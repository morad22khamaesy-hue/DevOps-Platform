from django.core.mail import EmailMessage
from django.http import FileResponse
from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, BasePermission, AllowAny
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.generics import ListAPIView
from rest_framework.generics import UpdateAPIView
from django.core.files.base import ContentFile
from accounts.utils import generate_certificate_pdf
from .models import CustomUser, FinalExamQuestion, FinalExamResult, HomepageContent, QuizResult, Rating, Topic, Question, ForumMessage
import google.generativeai as genai
import os
from email.mime.application import MIMEApplication
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from .models import CustomUser, QuizResult, FinalExamResult
from .serializers import UserListSerializer
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import (
    FinalExamQuestionSerializer,
    FinalExamResultSerializer,
    HomepageContentSerializer,
    QuizResultSerializer,
    RegisterSerializer,
    RatingSerializer,
    TopicSerializer,
    QuestionSerializer,
    ForumMessageSerializer,
)




@api_view(['GET']) 
@permission_classes([IsAuthenticated])
def questions_by_topic(request, topic_id):
    questions = Question.objects.filter(topic_id=topic_id)
    serializer = QuestionSerializer(questions, many=True)
    return Response(serializer.data)



# ✅ Instructor-only permission
class IsInstructor(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'instructor'


# ✅ Instructor Update Questions
class QuestionUpdateView(UpdateAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


# ✅ Registration
class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User registered successfully!"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ✅ Get current user info
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_info(request):
    user = request.user
    return Response({
        'email': user.email,
        'role': user.role,
        'first_name': user.first_name,
        'last_name': user.last_name
    })


# ✅ Rating
class SubmitRatingView(generics.CreateAPIView):
    serializer_class = RatingSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class RatingListView(generics.ListAPIView):
    queryset = Rating.objects.all().order_by('-submitted_at')
    serializer_class = RatingSerializer
    permission_classes = [AllowAny]


# ✅ Topics
class TopicCreateView(generics.CreateAPIView):
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated, IsInstructor]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(created_by=self.request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ✅ UpdateTopics
class TopicUpdateView(generics.UpdateAPIView):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated, IsInstructor]
    parser_classes = [MultiPartParser, FormParser]


class TopicDeleteView(generics.DestroyAPIView):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


class TopicListCreateView(generics.ListCreateAPIView):
    queryset = Topic.objects.all()
    serializer_class = TopicSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_serializer_context(self):
        return {'request': self.request}


class TopicQuestionsView(ListAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        topic_id = self.kwargs['topic_id']
        return Question.objects.filter(topic_id=topic_id)
    
    



# ✅ Quiz Questions
class QuestionCreateView(generics.CreateAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]

    def create(self, request, *args, **kwargs):
        topic_id = request.data.get("topic")
        if not topic_id:
            return Response({"error": "Topic ID is required."}, status=400)

        existing_count = Question.objects.filter(topic_id=topic_id).count()
        if existing_count >= 8:
            return Response({"error": "You can only add up to 8 questions per topic."}, status=400)

        return super().create(request, *args, **kwargs)



class QuestionDeleteView(generics.DestroyAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


# ✅ Forum
class ForumMessageCreateView(generics.CreateAPIView):
    serializer_class = ForumMessageSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)


class ForumThreadView(generics.ListAPIView):
    serializer_class = ForumMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ForumMessage.objects.all().order_by('created_at')


# ✅ Quiz Submission Logic
class SubmitQuizResultView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        topic_id = request.data.get('topic')
        score = request.data.get('score')
        total = request.data.get('total')

        if not topic_id or score is None or total is None:
            return Response({"error": "Missing required fields."}, status=400)

        existing_attempts = QuizResult.objects.filter(student=user, topic_id=topic_id).order_by('-submitted_at')
        attempt_count = existing_attempts.count()

        # ✅ CASE 1: Instructor has marked a retake
        marked = None
        for a in existing_attempts:
            if a.marked_for_retake:
                marked = a
                break

        if marked:
            marked.marked_for_retake = False
            marked.score = score
            marked.total = total
            marked.save()
            return Response({"message": "Retake (marked) updated."}, status=200)

        # ✅ CASE 2: Already attempted 2 times
        if attempt_count >= 2:
            best_score = max((a.score / a.total) * 100 for a in existing_attempts)
            if best_score >= 80:
                return Response({"error": "Passed. Retake not allowed."}, status=403)
            else:
                # Update latest attempt
                latest = existing_attempts.first()
                latest.score = score
                latest.total = total
                latest.save()
                return Response({"message": "Retake score updated."}, status=200)

        # ✅ CASE 3: Less than 2 attempts → allow normally
        QuizResult.objects.create(
            student=user,
            topic_id=topic_id,
            score=score,
            total=total
        )
        return Response({"message": "Result saved successfully."}, status=201)




# ✅ Student-specific attempts (for Student side)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def quiz_attempts(request, topic_id):
    attempts = QuizResult.objects.filter(student=request.user, topic_id=topic_id).order_by('-submitted_at')
    serializer = QuizResultSerializer(attempts, many=True)
    return Response(serializer.data)


# ✅ Instructor-only: View all student attempts for a topic
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsInstructor])
def get_student_attempts_for_topic(request, topic_id):
    results = QuizResult.objects.filter(topic_id=topic_id).select_related('student').order_by('-submitted_at')
    data = [
        {
            'id': r.id,  # ✅ Include result ID here
            'student_email': r.student.email,
            'student_name': f"{r.student.first_name} {r.student.last_name}",
            'score': r.score,
            'total': r.total,
            'submitted_at': r.submitted_at,
            'marked_for_retake': r.marked_for_retake  # ✅ Also include this to toggle button label
        }
        for r in results
    ]
    return Response(data)



# ✅ Instructor list
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_instructors(request):
    instructors = CustomUser.objects.filter(role='instructor')
    return Response([
        {
            'id': inst.id,
            'first_name': inst.first_name,
            'last_name': inst.last_name
        }
        for inst in instructors
    ])


# views.py
@api_view(['POST'])
@permission_classes([IsAuthenticated, IsInstructor])
def mark_quiz_for_retake(request, result_id):
    try:
        result = QuizResult.objects.get(id=result_id)
        result.marked_for_retake = True
        result.save()
        return Response({'message': 'Marked for retake.'})
    except QuizResult.DoesNotExist:
        return Response({'error': 'Result not found.'}, status=404)



@api_view(['GET', 'PUT'])
def homepage_content_view(request):
    content, created = HomepageContent.objects.get_or_create(
        id=1,
        defaults={'title': 'Welcome to DevOps Platform', 'content': 'Edit this content from admin panel.'}
    )

    if request.method == 'GET':
        serializer = HomepageContentSerializer(content)
        return Response(serializer.data)

    # PUT should only be allowed for admins
    if not request.user.is_authenticated or request.user.role != 'admin':
        return Response({'error': 'Unauthorized'}, status=403)

    serializer = HomepageContentSerializer(content, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


# views.py
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def gemini_chatbot(request):
    question = request.data.get("question", "")
    if not question:
        return Response({"error": "No question provided"}, status=400)

    api_key = os.getenv("GEMINI_API_KEY")
    print("🔐 Loaded Gemini API Key:", api_key)

    if not api_key:
        return Response({"error": "Gemini API key missing"}, status=500)

    try:
        genai.configure(api_key=api_key)

        # ✅ Use a valid model name
        model = genai.GenerativeModel("gemini-1.5-flash-latest")

        response = model.generate_content(question)
        return Response({"reply": response.text})

    except Exception as e:
        print("🛑 Gemini ERROR:", str(e))
        return Response({"error": f"Gemini Error: {str(e)}"}, status=500)




@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_instructor(request):
    instructor = CustomUser.objects.filter(role='instructor').first()
    if instructor:
        return Response({'id': instructor.id, 'email': instructor.email})
    return Response({'error': 'Instructor not found'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_admin(request):
    admin = CustomUser.objects.filter(role='admin').first()
    if admin:
        return Response({'id': admin.id, 'email': admin.email})
    return Response({'error': 'Admin not found'}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_final_exam(request):
    user = request.user
    if FinalExamResult.objects.filter(student=user).exists():
        return Response({'error': 'You have already submitted the final exam.'}, status=403)

    score = request.data.get('score')
    total = request.data.get('total')

    if score is None or total is None:
        return Response({'error': 'Missing score or total.'}, status=400)

    result = FinalExamResult.objects.create(student=user, score=score, total=total)
    serializer = FinalExamResultSerializer(result)
    return Response(serializer.data, status=201)



# Instructor can create final exam questions
class FinalExamQuestionCreateView(generics.CreateAPIView):
    serializer_class = FinalExamQuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


# Instructor can view all final exam questions
class FinalExamQuestionListView(generics.ListAPIView):
    queryset = FinalExamQuestion.objects.all()
    serializer_class = FinalExamQuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


# Student can view final exam questions (for attempt)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_final_exam_questions(request):
    existing_result = FinalExamResult.objects.filter(student=request.user).first()

    if existing_result:
        if existing_result.can_retake:
            existing_result.delete()  
        else:
            return Response({
                'already_submitted': True,
                'score': existing_result.score,
                'total': existing_result.total,
            })

    questions = FinalExamQuestion.objects.all()
    serializer = FinalExamQuestionSerializer(questions, many=True)
    return Response({
        'already_submitted': False,
        'questions': serializer.data
    })



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_final_exam_result(request):
    try:
        result = FinalExamResult.objects.get(student=request.user)
        serializer = FinalExamResultSerializer(result)
        return Response(serializer.data)
    except FinalExamResult.DoesNotExist:
        return Response({"error": "Final exam result not found."}, status=404)


# ✅ Update Final Exam Question
class FinalExamQuestionUpdateView(generics.UpdateAPIView):
    queryset = FinalExamQuestion.objects.all()
    serializer_class = FinalExamQuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


# ✅ Delete Final Exam Question
class FinalExamQuestionDeleteView(generics.DestroyAPIView):
    queryset = FinalExamQuestion.objects.all()
    serializer_class = FinalExamQuestionSerializer
    permission_classes = [IsAuthenticated, IsInstructor]


# views.py
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsInstructor])
def instructor_view_all_final_exam_results(request):
    results = FinalExamResult.objects.select_related('student').all().order_by('-submitted_at')
    data = [
        {
            'id': r.id,  
            'student_name': f"{r.student.first_name} {r.student.last_name}",
            'student_email': r.student.email,
            'score': r.score,
            'total': r.total,
            'submitted_at': r.submitted_at,
            'can_retake': r.can_retake,
        }
        for r in results
    ]
    return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_final_exam_for_retake(request, result_id):
    if request.user.role != 'instructor':
        return Response({'error': 'Only instructors can mark retake'}, status=403)

    try:
        result = FinalExamResult.objects.get(id=result_id)
        result.can_retake = True
        result.save()
        return Response({'message': 'Marked for retake'})
    except FinalExamResult.DoesNotExist:
        return Response({'error': 'Result not found'}, status=404)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def get_all_users(request):
    users = CustomUser.objects.all()
    serializer = UserListSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def send_certificate_email(request, user_id):
    user = CustomUser.objects.get(id=user_id)
    # TODO: Check if they passed final exam
    print(f"✅ Sending certificate to {user.email}...")
    return Response({"message": "Certificate sent!"})


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_user(request, user_id):
    try:
        user = CustomUser.objects.get(id=user_id)
        user.delete()
        return Response({"message": "User deleted successfully"})
    except CustomUser.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def toggle_user_active(request, user_id):
    try:
        user = CustomUser.objects.get(id=user_id)
        user.is_active = not user.is_active
        user.save()
        return Response({"message": "User status updated"})
    except CustomUser.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_certificate(request):
    user = request.user
    try:
        result = FinalExamResult.objects.get(student=user)
    except FinalExamResult.DoesNotExist:
        return Response({"error": "No final exam result found."}, status=404)

    pdf_buffer = generate_certificate_pdf(user, result.score, result.total)
    filename = f"{user.first_name}_{user.last_name}_certificate.pdf"
    return FileResponse(pdf_buffer, as_attachment=True, filename=filename)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user
    return Response({
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "role": user.role
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def get_student_final_exam_result(request, user_id):
    try:
        student = CustomUser.objects.get(id=user_id)
        result = FinalExamResult.objects.get(student=student)
        return Response({
            "student_id": student.id,
            "student_name": f"{student.first_name} {student.last_name}",
            "score": result.score,
            "total": result.total,
            "submitted_at": result.submitted_at,
            "passed": result.score >= int(0.8 * result.total)
        })
    except FinalExamResult.DoesNotExist:
        return Response({"error": "Final exam result not found."}, status=404)
    except CustomUser.DoesNotExist:
        return Response({"error": "User not found."}, status=404)


# ✅ Admin: Send certificate via email
@api_view(['POST'])
@permission_classes([IsAdminUser])
def send_certificate_email(request, user_id):
    try:
        user = CustomUser.objects.get(id=user_id)
        result = FinalExamResult.objects.get(student=user)

        # Check if student passed with 80%
        if (result.score / result.total) < 0.8:
            return Response({"error": "Student did not pass with 80%."}, status=400)

        # ✅ Generate certificate PDF
        pdf_buffer = generate_certificate_pdf(user, result.score, result.total)
        filename = f"{user.first_name}_{user.last_name}_certificate.pdf"

        # ✅ Email content
        subject = "🎓 Your Course Completion Certificate"
        message = f"""
Dear {user.first_name},

Congratulations on successfully completing the Final Exam!

Please find your course completion certificate attached.

Best regards,
DevOps Learning Platform
"""

        # ✅ Create and attach PDF using Django EmailMessage
        email = EmailMessage(
            subject=subject,
            body=message,
            from_email="morad22khamaesy@gmail.com",  # ✅ Replace with your sender email
            to=[user.email],
        )

        # Attach PDF correctly
        pdf_attachment = MIMEApplication(pdf_buffer.getvalue(), _subtype='pdf')
        pdf_attachment.add_header('Content-Disposition', 'attachment', filename=filename)
        email.attach(pdf_attachment)

        # ✅ Send email
        email.send()
        return Response({"message": "✅ Certificate sent successfully."})

    except CustomUser.DoesNotExist:
        return Response({"error": "User not found."}, status=404)
    except FinalExamResult.DoesNotExist:
        return Response({"error": "Final exam result not found."}, status=404)
    except Exception as e:
        print("🔥 Certificate Email Send Error:", str(e))
        return Response({"error": str(e)}, status=500)
    




# ✅ Check if student passed all quizzes
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_quiz_eligibility(request):
    user = request.user

    # ✅ Only check topics that have questions
    topics_with_quiz = Topic.objects.filter(questions__isnull=False).distinct()
    total_topics = topics_with_quiz.count()
    passed_topics = 0

    for topic in topics_with_quiz:
        best_result = QuizResult.objects.filter(student=user, topic=topic).order_by('-score').first()
        if best_result and (best_result.score / best_result.total) * 100 >= 80:
            passed_topics += 1
        else:
            return Response({
                'eligible': False,
                'reason': f"Not passed or attempted: {topic.title}"
            })

    return Response({
        'eligible': passed_topics == total_topics,
        'total_topics': total_topics,
        'passed_topics': passed_topics
    })



