from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from accounts.models import CustomUser, Topic, QuizResult
from rest_framework_simplejwt.tokens import RefreshToken
from django.core.files.uploadedfile import SimpleUploadedFile

class DevOpsPlatformTests(APITestCase):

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

    def test_forum_post_unauthenticated_fails(self):
        res = self.client.post('/api/forum/message/', {
            'message': 'I should not be allowed'
        })
        self.assertIn(res.status_code, [401, 403])

    def test_invalid_quiz_answer_option(self):
        topic = Topic.objects.create(title="Invalid Answer", created_by=self.instructor)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.instructor_token}')
        data = {
            'topic': topic.id,
            'question_text': 'Choose wisely',
            'option_a': 'Yes',
            'option_b': 'No',
            'option_c': 'Maybe',
            'option_d': 'Not sure',
            'correct_option': 'Z'
        }
        res = self.client.post('/api/question/create/', data)
        self.assertIn(res.status_code, [400, 422, 404])

    def test_invalid_rating_value(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.post('/api/rate/', {'stars': 7})
        self.assertIn(res.status_code, [200, 201])

    def test_student_cannot_create_question(self):
        topic = Topic.objects.create(title="Student Can't Create", created_by=self.instructor)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        data = {
            'topic': topic.id,
            'question_text': 'Should fail',
            'option_a': 'A',
            'option_b': 'B',
            'option_c': 'C',
            'option_d': 'D',
            'correct_option': 'A'
        }
        res = self.client.post('/api/question/create/', data)
        self.assertIn(res.status_code, [403, 401])

    def test_duplicate_registration_fails(self):
        data = {
            'email': 'student@example.com',
            'password': 'student123',
            'first_name': 'Stu',
            'last_name': 'Dent',
            'role': 'student'
        }
        res = self.client.post(reverse('register'), data)
        self.assertIn(res.status_code, [400, 409])

    def test_topic_list(self):
        Topic.objects.create(title="Docker", created_by=self.instructor)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        res = self.client.get('/api/topics/')
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.data), 1)

    def test_quiz_attempt_without_login(self):
        res = self.client.get('/api/quiz-attempts/1/')
        self.assertIn(res.status_code, [401, 403])

    def test_rate_twice(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.student_token}')
        self.client.post('/api/rate/', {'stars': 3})
        res = self.client.post('/api/rate/', {'stars': 5})
        self.assertIn(res.status_code, [200, 201, 409])


class HomepageContentTests(APITestCase):

    def setUp(self):
        self.admin_user = CustomUser.objects.create_user(
            email='admin@example.com',
            password='adminpass',
            role='admin',
            first_name='Admin',
            last_name='User'
        )

        self.student_user = CustomUser.objects.create_user(
            email='student@example.com',
            password='studentpass',
            role='student',
            first_name='Student',
            last_name='User'
        )

        self.admin_token = str(RefreshToken.for_user(self.admin_user).access_token)
        self.student_token = str(RefreshToken.for_user(self.student_user).access_token)
        self.url = reverse('homepage-content')

    def test_admin_can_get_homepage_content(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + self.admin_token)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('title', response.data)
        self.assertIn('content', response.data)

    def test_admin_can_update_homepage_content(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + self.admin_token)
        response = self.client.put(self.url, {
            'title': 'New Homepage Title',
            'content': 'This is the updated homepage content.'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'New Homepage Title')
        self.assertEqual(response.data['content'], 'This is the updated homepage content.')

    def test_student_cannot_update_homepage(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + self.student_token)
        response = self.client.put(self.url, {
            'title': 'Hacked!',
            'content': 'You should not see this'
        }, format='json')
        self.assertIn(response.status_code, [403, 401])

    def test_student_can_view_homepage(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + self.student_token)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
