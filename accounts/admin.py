from django.contrib import admin
from .models import CustomUser, Rating, Topic, Question, ForumMessage

admin.site.register(CustomUser)
admin.site.register(Rating)
admin.site.register(Topic)
admin.site.register(Question)
admin.site.register(ForumMessage)
