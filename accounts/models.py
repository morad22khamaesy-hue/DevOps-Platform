from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.conf import settings
from django.contrib.auth import get_user_model


# ---------- Custom User Manager ----------
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


# ---------- Custom User Model ----------
class CustomUser(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = (
        ('student', 'Student'),
        ('instructor', 'Instructor'),
        ('admin', 'Admin'),
    )

    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    def __str__(self):
        return self.email

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"


User = get_user_model()


# ---------- Rating ----------
class Rating(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    stars = models.IntegerField()
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} rated {self.stars} stars"


# ---------- Topic ----------
class Topic(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    video_url = models.URLField(blank=True)
    presentation_file = models.FileField(upload_to='presentations/', blank=True, null=True)
    summary_file = models.FileField(upload_to='summaries/', blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    time_limit = models.PositiveIntegerField(default=5, help_text="Time limit in minutes")  

    def __str__(self):
        return self.title



# ---------- Question ----------
class Question(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)
    correct_option = models.CharField(max_length=1, choices=[('A', 'A'), ('B', 'B'), ('C', 'C'), ('D', 'D')])
    marked_for_retake = models.BooleanField(default=False)
    
    time_limit = models.PositiveIntegerField(default=60, help_text="Time limit in seconds")  

    def __str__(self):
        return self.question_text[:50]


class QuizResult(models.Model):
    student = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE)
    score = models.IntegerField()
    total = models.IntegerField()
    submitted_at = models.DateTimeField(auto_now_add=True)
    marked_for_retake = models.BooleanField(default=False)
    
    class Meta:
        unique_together = ('student', 'topic', 'submitted_at')  # Optional uniqueness constraint

    def __str__(self):
        return f"{self.student.email} scored {self.score}/{self.total} on {self.topic.title}"

# ---------- Forum ----------
class ForumMessage(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    instructor = models.ForeignKey(User, related_name='instructor_forum', on_delete=models.CASCADE)
    message = models.TextField()
    reply_to = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender.email} to {self.instructor.email}: {self.message[:30]}"




class HomepageContent(models.Model):
    title = models.CharField(max_length=255)
    content = models.TextField()

    def __str__(self):
        return self.title



class FinalExamResult(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    score = models.IntegerField()
    total = models.IntegerField()
    submitted_at = models.DateTimeField(auto_now_add=True)
    can_retake = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.student.email} - {self.score}/{self.total}"
    
class FinalExamQuestion(models.Model):
    question_text = models.TextField()
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)
    correct_option = models.CharField(max_length=1, choices=[('A', 'A'), ('B', 'B'), ('C', 'C'), ('D', 'D')])
    time_limit = models.PositiveIntegerField(default=60, help_text="Time limit in seconds")

    # ✅ Add this line:
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='final_exam_questions',
        null=True,  # Allow optional to avoid breaking old entries
        blank=True
    )

    def __str__(self):
        return self.question_text[:50]


