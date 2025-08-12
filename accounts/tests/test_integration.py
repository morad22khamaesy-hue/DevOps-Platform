from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from accounts.models import CustomUser, Topic, QuizResult
from rest_framework_simplejwt.tokens import RefreshToken

class IntegrationTests(APITestCase):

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

    def test_view_quiz_attempts(self):
        topic = Topic.objects.create(title="Attempt Topic", created_by=self.instructor)
        QuizResult.objects.create(student=self.student, topic=topic, score=3, total=5)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.get(f'/api/quiz-attempts/{topic.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.data), 1)

    def test_forum_message_creation(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.post('/api/forum/message/', {
            'message': 'Can you explain CI/CD?',
            'instructor': self.instructor.id
        })
        self.assertEqual(res.status_code, 201)

    def test_homepage_content_get_put(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.admin_token}')
        put_res = self.client.put('/api/homepage/', {
            'title': 'DevOps Platform',
            'content': 'Learn DevOps from experts'
        }, format='json')
        self.assertEqual(put_res.status_code, 200)
        get_res = self.client.get('/api/homepage/')
        self.assertEqual(get_res.status_code, 200)
        self.assertEqual(get_res.data['title'], 'DevOps Platform')

    def test_student_registration(self):
        res = self.client.post('/api/register/', {
            'email': 'newstudent@example.com',
            'password': 'testpass123',
            'role': 'student',
            'first_name': 'New',
            'last_name': 'Student'
        })
        self.assertEqual(res.status_code, 201)
        self.assertIn('message', res.data)

    def test_student_access_admin_endpoint(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.get('/api/homepage/')
        self.assertEqual(res.status_code, 200)

    def test_instructor_creates_topic(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        res = self.client.post('/api/topics/', {
            'title': 'Docker Basics'
        }, format='json')
        self.assertIn(res.status_code, [200, 201])

    def test_instructor_create_quiz_without_topic(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        res = self.client.post('/api/quizzes/', {
            'title': 'Invalid Quiz',
            'questions': []
        }, format='json')
        self.assertIn(res.status_code, [400, 422, 404])

    def test_login_wrong_credentials(self):
        res = self.client.post('/api/token/', {
            'email': 'student@example.com',
            'password': 'wrongpass'
        })
        self.assertIn(res.status_code, [401, 404])
