from rest_framework import serializers
from .models import CustomUser, FinalExamQuestion, FinalExamResult, HomepageContent, QuizResult, Rating, Topic, Question, ForumMessage

# ---------- Registration Serializer ----------
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ['email', 'first_name', 'last_name', 'password', 'role']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        return user


# ---------- Rating Serializer ----------
class RatingSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = Rating
        fields = ['id', 'stars', 'submitted_at', 'user']

    def get_user(self, obj):
        return {
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name
        }


# ---------- Topic Serializer ----------
class TopicSerializer(serializers.ModelSerializer):
    created_by_email = serializers.EmailField(source='created_by.email', read_only=True)
    presentation_file_url = serializers.SerializerMethodField()
    summary_file_url = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = [
            'id', 'title', 'description', 'video_url',
            'presentation_file', 'summary_file',
            'created_by_email', 'presentation_file_url', 'summary_file_url',
            'time_limit' 
        ]
        read_only_fields = ['created_by', 'created_by_email']


    def get_presentation_file_url(self, obj):
        request = self.context.get('request')
        if obj.presentation_file and request:
            return request.build_absolute_uri(obj.presentation_file.url)
        return None

    def get_summary_file_url(self, obj):
        request = self.context.get('request')
        if obj.summary_file and request:
            return request.build_absolute_uri(obj.summary_file.url)
        return None

    def update(self, instance, validated_data):
        instance.title = validated_data.get('title', instance.title)
        instance.description = validated_data.get('description', instance.description)
        instance.video_url = validated_data.get('video_url', instance.video_url)

        if 'presentation_file' in validated_data:
            instance.presentation_file = validated_data['presentation_file']

        if 'summary_file' in validated_data:
            instance.summary_file = validated_data['summary_file']

        instance.save()
        return instance




# ---------- Question Serializer ----------
class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = '__all__'


# ---------- Forum Message Serializer ----------
class ForumMessageSerializer(serializers.ModelSerializer):
    sender_email = serializers.ReadOnlyField(source='sender.email')
    instructor_email = serializers.ReadOnlyField(source='instructor.email')
    sender_role = serializers.ReadOnlyField(source='sender.role')
    instructor_role = serializers.ReadOnlyField(source='instructor.role')

    class Meta:
        model = ForumMessage
        fields = [
            'id', 'sender_email', 'instructor_email',
            'sender_role', 'instructor_role',
            'message', 'reply_to', 'created_at',
            'sender', 'instructor'
        ]
        read_only_fields = ['sender']



# ---------- Quiz Result Serializer ----------
class QuizResultSerializer(serializers.ModelSerializer):
    topic_title = serializers.ReadOnlyField(source='topic.title')
    student_email = serializers.ReadOnlyField(source='student.email')
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = QuizResult
        fields = ['id', 'student', 'student_email', 'student_name', 'topic', 'topic_title', 'score', 'total', 'submitted_at','marked_for_retake']
        read_only_fields = ['student', 'submitted_at']

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}"



# ---------- Home page Serializer ----------
class HomepageContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = HomepageContent
        fields = ['title', 'content']


class FinalExamResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinalExamResult
        fields = ['id', 'student', 'score', 'total', 'submitted_at']
        read_only_fields = ['student', 'submitted_at']

class FinalExamQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinalExamQuestion
        fields = '__all__'
        read_only_fields = ['created_by']



class UserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'is_active']
