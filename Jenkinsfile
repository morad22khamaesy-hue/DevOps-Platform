pipeline {
    agent any

    environment {
        VENV_DIR = 'venv'
    }

    stages {
        stage('Setup Python Env') {
            steps {
                sh '''
                    python -m venv $VENV_DIR
                    . $VENV_DIR/bin/activate
                    pip install --upgrade pip
                    pip install -r requirements.txt
                    pip install unittest-xml-reporting coverage
                '''
            }
        }

        stage('Run Unit Tests') {
            steps {
                sh '''
                    . $VENV_DIR/bin/activate
                    mkdir -p test-reports/unit
                    coverage run --source=accounts manage.py test accounts.tests.test_unit \
                      --testrunner=xmlrunner.extra.djangotestrunner.XMLTestRunner \
                      --verbosity=2 --output-dir=test-reports/unit
                '''
            }
        }

        stage('Run Integration Tests') {
            steps {
                sh '''
                    . $VENV_DIR/bin/activate
                    mkdir -p test-reports/integration
                    coverage run --append --source=accounts manage.py test accounts.tests.test_integration \
                      --testrunner=xmlrunner.extra.djangotestrunner.XMLTestRunner \
                      --verbosity=2 --output-dir=test-reports/integration
                '''
            }
        }

        stage('Generate Coverage Report') {
            steps {
                sh '''
                    . $VENV_DIR/bin/activate
                    coverage report
                    coverage xml -o coverage.xml
                '''
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-reports/**/*.xml'
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: '.',
                reportFiles: 'coverage.xml',
                reportName: 'Coverage Report'
            ])
        }
    }
}
