from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    # Auth & Users
    RegisterView, check_quiz_eligibility, delete_user, download_certificate, gemini_chatbot, get_all_users, homepage_content_view, instructor_view_all_final_exam_results, mark_final_exam_for_retake, send_certificate_email, toggle_user_active, user_info, get_instructor, get_admin,

    # Ratings
    SubmitRatingView, RatingListView,

    # Topics & Questions
    TopicCreateView, TopicDeleteView, TopicListCreateView, TopicUpdateView,
    QuestionCreateView, QuestionDeleteView, QuestionUpdateView, questions_by_topic,
    TopicQuestionsView,

    # Quiz Results
    SubmitQuizResultView, quiz_attempts, get_student_attempts_for_topic, mark_quiz_for_retake,

    # Forum
    ForumMessageCreateView, ForumThreadView, list_instructors,

    # Final Exam
    submit_final_exam, get_final_exam_questions, get_final_exam_result,
    FinalExamQuestionCreateView, FinalExamQuestionListView,
    FinalExamQuestionUpdateView, FinalExamQuestionDeleteView, user_profile
)
from accounts import views

urlpatterns = [
    # ✅ JWT Authentication
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # ✅ User Info
    path('register/', RegisterView.as_view(), name='register'),
    path('user/', user_info, name='user-info'),
    path('users/instructor/', get_instructor, name='get-instructor'),
    path('users/admin/', get_admin, name='get-admin'),
    path('users/instructors/', list_instructors, name='list-instructors'),

    # ✅ Rating
    path('rate/', SubmitRatingView.as_view(), name='rate-site'),
    path('ratings/', RatingListView.as_view(), name='ratings'),

    # ✅ Topics
    path('topic/create/', TopicCreateView.as_view(), name='topic-create'),
    path('topic/delete/<int:pk>/', TopicDeleteView.as_view(), name='topic-delete'),
    path('topics/', TopicListCreateView.as_view(), name='topics'),
    path('topic/update/<int:pk>/', TopicUpdateView.as_view(), name='topic-update'),

    # ✅ Questions
    path('question/create/', QuestionCreateView.as_view(), name='question-create'),
    path('question/delete/<int:pk>/', QuestionDeleteView.as_view(), name='question-delete'),
    path('question/update/<int:pk>/', QuestionUpdateView.as_view(), name='question-update'),
    path('questions/by-topic/<int:topic_id>/', questions_by_topic, name='questions-by-topic'),
    path('quiz/<int:topic_id>/', TopicQuestionsView.as_view(), name='quiz-questions'),

    # ✅ Quiz Results
    path('quiz-result/', SubmitQuizResultView.as_view(), name='submit-quiz-result'),
    path('quiz-attempts/<int:topic_id>/', quiz_attempts, name='quiz-attempts'),
    path('instructor/quiz-results/<int:topic_id>/', get_student_attempts_for_topic, name='instructor-quiz-results'),
    path('quiz-retake/mark/<int:result_id>/', mark_quiz_for_retake, name='quiz-retake'),

    # ✅ Forum
    path('forum/message/', ForumMessageCreateView.as_view(), name='forum-send'),
    path('forum/thread/', ForumThreadView.as_view(), name='forum-view'),

    # ✅ Final Exam
    path('final-exam/submit/', submit_final_exam, name='submit-final-exam'),
    path('final-exam/questions/', get_final_exam_questions, name='get-final-exam-questions'),
    path('final-exam/questions/create/', FinalExamQuestionCreateView.as_view(), name='create-final-exam-question'),
    path('final-exam/questions/list/', FinalExamQuestionListView.as_view(), name='list-final-exam-questions'),
    path('final-exam/questions/<int:pk>/', FinalExamQuestionUpdateView.as_view(), name='update-final-exam-question'),
    path('final-exam/questions/delete/<int:pk>/', FinalExamQuestionDeleteView.as_view(), name='delete-final-exam-question'),
    path('final-exam/result/', get_final_exam_result, name='get-final-exam-result'),
    path('instructor/final-exam-results/', instructor_view_all_final_exam_results, name='instructor-final-exam-results'),
    path('final-exam/retake/<int:result_id>/', mark_final_exam_for_retake, name='final-exam-retake'),
    path('final-exam/download-certificate/', download_certificate),
    # ✅ Homepage & Chat
    path('homepage/', homepage_content_view, name='homepage-content'),
    path("gemini-chat/", gemini_chatbot, name="gemini-chat"),
    path('admin/users/', get_all_users),
    path('admin/send-certificate/<int:user_id>/', send_certificate_email),
    path('admin/users/delete/<int:user_id>/', delete_user),
    path('admin/users/toggle-active/<int:user_id>/', toggle_user_active),
    path('profile/', user_profile),
    path('final-exam/result/<int:user_id>/', views.get_student_final_exam_result),
    path('student/quiz-eligibility/', check_quiz_eligibility, name='quiz-eligibility'),





]

# ✅ Serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
