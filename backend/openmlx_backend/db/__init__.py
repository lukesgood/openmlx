"""Database initialization and session management."""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from openmlx_backend.config import Config
from openmlx_backend.db.models import Base


def get_database_url() -> str:
    """Get the database URL from config."""
    db_path = Config.get_conversations_db_path()
    # Ensure parent directory exists
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return f"sqlite:///{db_path}"


# Create engine with SQLite
engine = create_engine(
    get_database_url(),
    connect_args={"check_same_thread": False},  # Required for SQLite
    echo=False,
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db() -> None:
    """Initialize the database by creating all tables."""
    Base.metadata.create_all(bind=engine)


def get_db_session():
    """Get a database session.

    Yields:
        Session: SQLAlchemy session instance.
    """
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
