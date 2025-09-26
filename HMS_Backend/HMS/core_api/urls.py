from django.urls import path , include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import PatientViewSet,PatientDocumentViewSet

urlpatterns = [
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('patients/', PatientViewSet.as_view({
        'get': 'list',   # For retrieving all patients
       
    }), name='patients'),
    path('add-patients/', PatientViewSet.as_view({'post': 'create'}), name='add_patients'),
    path('patient-documents/<int:patient_id>/', 
         PatientDocumentViewSet.as_view({'get': 'list', 'post': 'create'}), 
         name='patient_documents'),
   
]



