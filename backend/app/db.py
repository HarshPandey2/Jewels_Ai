"""MongoDB connection using Motor."""

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING
from pymongo.errors import PyMongoError

from app.config import settings

client: AsyncIOMotorClient | None = None
db = None


def _create_client() -> AsyncIOMotorClient:
    return AsyncIOMotorClient(
        settings.MONGODB_URI,
        appname="karatplus-api",
        serverSelectionTimeoutMS=10000,
        connectTimeoutMS=10000,
        socketTimeoutMS=45000,
        maxPoolSize=20,
        retryWrites=True,
    )


async def get_db():
    global client, db
    if client is None:
        client = _create_client()
        db = client[settings.MONGODB_DB]
        await client.admin.command("ping")
    return db


async def init_db() -> None:
    database = await get_db()
    coll = database["jewelry"]
    await coll.create_index([("created_at", DESCENDING)], name="created_at_desc")
    await coll.create_index([("status", ASCENDING), ("created_at", DESCENDING)], name="status_created_at")
    await coll.create_index([("file_hash", ASCENDING)], name="file_hash")
    await coll.create_index(
        [("image_filename", "text"), ("raw_text", "text")],
        name="jewelry_search_text",
        default_language="none",
    )


async def close_db() -> None:
    global client, db
    if client is not None:
        client.close()
    client = None
    db = None


async def is_db_available() -> bool:
    try:
        database = await get_db()
        await database.command("ping")
        return True
    except PyMongoError:
        return False


def get_db_sync():
    """For use in sync contexts (e.g. seed script)."""
    c = _create_client()
    return c[settings.MONGODB_DB]
