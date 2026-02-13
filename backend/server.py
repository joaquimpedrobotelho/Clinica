from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from passlib.context import CryptContext
import jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

SECRET_KEY = os.environ.get('JWT_SECRET', 'clinic-secret-key-change-in-production')
ALGORITHM = "HS256"

# Models
class AppointmentCreate(BaseModel):
    nome: str
    telefone: str
    servico: str
    data_preferida: str
    mensagem: Optional[str] = ""

class Appointment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str
    telefone: str
    servico: str
    data_preferida: str
    mensagem: Optional[str] = ""
    status: str = "pendente"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ServiceCreate(BaseModel):
    nome: str
    descricao: str
    icone: str

class Service(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str
    descricao: str
    icone: str

class DoctorCreate(BaseModel):
    nome: str
    especialidade: str
    descricao: str
    imagem: str

class Doctor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str
    especialidade: str
    descricao: str
    imagem: str

class SettingsUpdate(BaseModel):
    whatsapp_number: Optional[str] = None
    clinic_name: Optional[str] = None
    clinic_address: Optional[str] = None
    clinic_hours: Optional[str] = None

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "settings"
    whatsapp_number: str
    clinic_name: str
    clinic_address: str
    clinic_hours: str

class AdminLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    token: str
    type: str = "Bearer"

# Auth functions
def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")

# Public routes
@api_router.get("/")
async def root():
    return {"message": "Clínica Vida Nova API"}

@api_router.post("/appointments", response_model=Appointment)
async def create_appointment(appointment: AppointmentCreate):
    appointment_obj = Appointment(**appointment.model_dump())
    doc = appointment_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.appointments.insert_one(doc)
    return appointment_obj

@api_router.get("/services", response_model=List[Service])
async def get_services():
    services = await db.services.find({}, {"_id": 0}).to_list(1000)
    return services

@api_router.get("/doctors", response_model=List[Doctor])
async def get_doctors():
    doctors = await db.doctors.find({}, {"_id": 0}).to_list(1000)
    return doctors

@api_router.get("/settings", response_model=Settings)
async def get_settings():
    settings = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    if not settings:
        default_settings = Settings(
            whatsapp_number="921776361",
            clinic_name="Clínica Vida Nova",
            clinic_address="Talatona, Luanda, Angola",
            clinic_hours="Segunda a Sexta: 8h - 18h | Sábado: 8h - 13h"
        )
        await db.settings.insert_one(default_settings.model_dump())
        return default_settings
    return Settings(**settings)

# Admin routes
@api_router.post("/admin/login", response_model=Token)
async def admin_login(login: AdminLogin):
    # Simple hardcoded admin for demo (username: admin, password: admin123)
    if login.username == "admin" and login.password == "admin123":
        token = jwt.encode({"username": login.username}, SECRET_KEY, algorithm=ALGORITHM)
        return Token(token=token)
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas")

@api_router.get("/admin/appointments", response_model=List[Appointment], dependencies=[Depends(verify_token)])
async def get_appointments_admin():
    appointments = await db.appointments.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for apt in appointments:
        if isinstance(apt.get('created_at'), str):
            apt['created_at'] = datetime.fromisoformat(apt['created_at'])
    return appointments

@api_router.patch("/admin/appointments/{appointment_id}", dependencies=[Depends(verify_token)])
async def update_appointment_status(appointment_id: str, status_update: dict):
    result = await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"status": status_update.get("status", "pendente")}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Agendamento não encontrado")
    return {"message": "Status atualizado"}

@api_router.post("/admin/services", response_model=Service, dependencies=[Depends(verify_token)])
async def create_service(service: ServiceCreate):
    service_obj = Service(**service.model_dump())
    await db.services.insert_one(service_obj.model_dump())
    return service_obj

@api_router.delete("/admin/services/{service_id}", dependencies=[Depends(verify_token)])
async def delete_service(service_id: str):
    result = await db.services.delete_one({"id": service_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Serviço não encontrado")
    return {"message": "Serviço eliminado"}

@api_router.post("/admin/doctors", response_model=Doctor, dependencies=[Depends(verify_token)])
async def create_doctor(doctor: DoctorCreate):
    doctor_obj = Doctor(**doctor.model_dump())
    await db.doctors.insert_one(doctor_obj.model_dump())
    return doctor_obj

@api_router.delete("/admin/doctors/{doctor_id}", dependencies=[Depends(verify_token)])
async def delete_doctor(doctor_id: str):
    result = await db.doctors.delete_one({"id": doctor_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Médico não encontrado")
    return {"message": "Médico eliminado"}

@api_router.patch("/admin/settings", response_model=Settings, dependencies=[Depends(verify_token)])
async def update_settings(settings_update: SettingsUpdate):
    update_data = {k: v for k, v in settings_update.model_dump().items() if v is not None}
    if update_data:
        await db.settings.update_one(
            {"id": "settings"},
            {"$set": update_data},
            upsert=True
        )
    settings = await db.settings.find_one({"id": "settings"}, {"_id": 0})
    return Settings(**settings)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_seed_data():
    """Seed initial data if collections are empty"""
    services_count = await db.services.count_documents({})
    if services_count == 0:
        initial_services = [
            {"id": str(uuid.uuid4()), "nome": "Consultas Gerais", "descricao": "Atendimento médico geral para todas as idades", "icone": "Stethoscope"},
            {"id": str(uuid.uuid4()), "nome": "Pediatria", "descricao": "Cuidados especializados para crianças e adolescentes", "icone": "Baby"},
            {"id": str(uuid.uuid4()), "nome": "Cardiologia", "descricao": "Exames e tratamentos do coração", "icone": "Heart"},
            {"id": str(uuid.uuid4()), "nome": "Laboratório", "descricao": "Análises clínicas e exames laboratoriais", "icone": "FlaskConical"},
        ]
        await db.services.insert_many(initial_services)
    
    doctors_count = await db.doctors.count_documents({})
    if doctors_count == 0:
        initial_doctors = [
            {
                "id": str(uuid.uuid4()),
                "nome": "Dr. João Silva",
                "especialidade": "Clínico Geral",
                "descricao": "15 anos de experiência em medicina geral",
                "imagem": "https://images.unsplash.com/photo-1666887360369-1901f341fdad?auto=format&fit=crop&w=400&q=80"
            },
            {
                "id": str(uuid.uuid4()),
                "nome": "Dra. Maria Santos",
                "especialidade": "Pediatra",
                "descricao": "Especialista em saúde infantil com 12 anos de experiência",
                "imagem": "https://images.unsplash.com/photo-1678695972687-033fa0bdbac9?auto=format&fit=crop&w=400&q=80"
            },
            {
                "id": str(uuid.uuid4()),
                "nome": "Dr. António Costa",
                "especialidade": "Cardiologista",
                "descricao": "Especialista em doenças cardiovasculares",
                "imagem": "https://images.unsplash.com/photo-1666887360369-1901f341fdad?auto=format&fit=crop&w=400&q=80"
            },
        ]
        await db.doctors.insert_many(initial_doctors)
    
    settings_exists = await db.settings.find_one({"id": "settings"})
    if not settings_exists:
        default_settings = {
            "id": "settings",
            "whatsapp_number": "921776361",
            "clinic_name": "Clínica Vida Nova",
            "clinic_address": "Talatona, Luanda, Angola",
            "clinic_hours": "Segunda a Sexta: 8h - 18h | Sábado: 8h - 13h"
        }
        await db.settings.insert_one(default_settings)