from sqlalchemy import Column, Integer, String, DateTime
from core.database import Base

class Task(Base):

    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True)
    event_id = Column(String)
    title = Column(String)
    priority = Column(String)
    deadline = Column(DateTime)
    status = Column(String)