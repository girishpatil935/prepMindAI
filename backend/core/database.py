from motor.motor_asyncio import AsyncIOMotorClient
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    ANTHROPIC_API_KEY: str
    MONGODB_URL: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "prepMindAI"

    class Config:
        env_file = ".env"

settings = Settings()

# Global DB client (set on startup)
class Database:
    client: AsyncIOMotorClient = None
    db = None

db_state = Database()

async def connect_db():
    db_state.client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_state.db = db_state.client[settings.MONGODB_DB_NAME]
    print(f"✅ Connected to MongoDB: {settings.MONGODB_DB_NAME}")

async def disconnect_db():
    if db_state.client:
        db_state.client.close()
        print("🔌 Disconnected from MongoDB")

def get_db():
    return db_state.db
