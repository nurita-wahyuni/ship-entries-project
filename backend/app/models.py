from sqlalchemy import Column, Integer, Float, String, TIMESTAMP
from .database import Base
import datetime

class ShipMeasurement(Base):
    __tablename__ = "ship_measurements"

    id = Column(Integer, primary_key=True, index=True)
    month = Column(String(20))
    luar_negeri = Column(Float, default=0)
    dalam_negeri = Column(Float, default=0)
    perintis = Column(Float, default=0)
    rakyat = Column(Float, default=0)
    total = Column(Float, default=0)
    created_at = Column(TIMESTAMP, default=datetime.datetime.utcnow)