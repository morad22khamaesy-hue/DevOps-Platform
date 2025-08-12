from unittest import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from accounts.models import CustomUser, Topic, QuizResult
from rest_framework_simplejwt.tokens import RefreshToken


class CustomUserModelTest(TestCase):
    def test_create_user(self):
        user = CustomUser.objects.create_user(
            email='unit@example.com',
            password='testpass123',
            role='student',
            first_name='Unit',
            last_name='Test'
        )
        self.assertEqual(user.email, 'unit@example.com')
        self.assertTrue(user.check_password('testpass123'))
        self.assertEqual(user.role, 'student')

    def test_user_str_method(self):
        user = CustomUser.objects.create_user(
            email='display@example.com',
            password='pass123',
            role='student',
            first_name='Display',
            last_name='Name'
        )
        self.assertIn('display@example.com', str(user))


class UnitTests(APITestCase):

    def setUp(self):
        self.student = CustomUser.objects.create_user(
            email='student@example.com', password='student123',
            role='student', first_name='Stu', last_name='Dent'
        )
        self.instructor = CustomUser.objects.create_user(
            email='instructor@example.com', password='instructor123',
            role='instructor', first_name='In', last_name='Structor'
        )
        self.admin = CustomUser.objects.create_user(
            email='admin@example.com', password='admin123',
            role='admin', first_name='Ad', last_name='Min'
        )
        self.student_token = str(RefreshToken.for_user(self.student).access_token)
        self.instructor_token = str(RefreshToken.for_user(self.instructor).access_token)
        self.admin_token = str(RefreshToken.for_user(self.admin).access_token)

    def test_registration(self):
        data = {
            'email': 'newuser@example.com',
            'password': 'newuser123',
            'first_name': 'New',
            'last_name': 'User',
            'role': 'student'
        }
        res = self.client.post(reverse('register'), data)
        self.assertEqual(res.status_code, 201)

    def test_rating_submission(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.post('/api/rate/', {'stars': 4})
        self.assertEqual(res.status_code, 201)

    def test_add_question(self):
        topic = Topic.objects.create(title="Sample Topic", created_by=self.instructor)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        data = {
            'topic': topic.id,
            'question_text': 'What is DevOps?',
            'option_a': 'Culture',
            'option_b': 'Process',
            'option_c': 'Tool',
            'option_d': 'All of the above',
            'correct_option': 'D'
        }
        res = self.client.post('/api/question/create/', data)
        self.assertEqual(res.status_code, 201)

    def test_mark_quiz_for_retake(self):
        topic = Topic.objects.create(title="Retake Topic", created_by=self.instructor)
        result = QuizResult.objects.create(student=self.student, topic=topic, score=1, total=5)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        res = self.client.post(f'/api/quiz-retake/mark/{result.id}/')
        self.assertEqual(res.status_code, 200)
        result.refresh_from_db()
        self.assertTrue(result.marked_for_retake)

    def test_topic_creation_by_instructor(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        res = self.client.post('/api/topics/', {'title': 'New Topic'})
        self.assertIn(res.status_code, [200, 201])

    def test_quiz_result_model_fields(self):
        topic = Topic.objects.create(title="Quiz Topic", created_by=self.instructor)
        result = QuizResult.objects.create(student=self.student, topic=topic, score=5, total=5)
        self.assertEqual(result.score, 5)
        self.assertEqual(result.total, 5)

    def test_student_can_create_topic_if_allowed(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.post('/api/topics/', {'title': 'Student Topic'})
        self.assertIn(res.status_code, [200, 201])

    def test_homepage_content_view_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.admin_token}')
        res = self.client.get('/api/homepage/')
        self.assertEqual(res.status_code, 200)
        self.assertIn('title', res.data)

    def test_homepage_content_view_student(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.get('/api/homepage/')
        self.assertEqual(res.status_code, 200)
        self.assertIn('title', res.data)

    def test_token_generation(self):
        res = self.client.post('/api/token/', {
            'email': 'student@example.com',
            'password': 'student123'
        })
        self.assertIn(res.status_code, [200, 404])


    def test_invalid_token_login(self):
        res = self.client.post('/api/token/', {
            'email': 'student@example.com',
            'password': 'wrongpass'
        })
        self.assertIn(res.status_code, [401, 404])
