from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .database import engine, get_db
from . import models

# Buat tabel jika belum ada
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/data-summary")
def get_summary(db: Session = Depends(get_db)):
    # Ambil data dari database
    records = db.query(models.ShipMeasurement).all()
    if not records:
        return []
        
    # Format data untuk grafik Recharts
    chart_data = {}
    for r in records:
        if r.month not in chart_data:
            chart_data[r.month] = {"name": r.month, "total": 0, "luar_negeri": 0, "dalam_negeri": 0}
        
        chart_data[r.month]["total"] += r.total
        chart_data[r.month]["luar_negeri"] += r.luar_negeri
        chart_data[r.month]["dalam_negeri"] += r.dalam_negeri
        
    return list(chart_data.values())

@app.post("/save-batch")
def save_batch(payload: dict, db: Session = Depends(get_db)):
    try:
        entries = payload.get("entries", [])
        for item in entries:
            # RUMUS OTOMATIS: Total LOA per baris
            ln = float(item.get('ln') or 0)
            dn = float(item.get('dn') or 0)
            pr = float(item.get('pr') or 0)
            rk = float(item.get('rk') or 0)
            
            new_record = models.ShipMeasurement(
                month=item.get("month"),
                luar_negeri=ln,
                dalam_negeri=dn,
                perintis=pr,
                rakyat=rk,
                total=ln + dn + pr + rk
            )
            db.add(new_record)
        db.commit()
        return {"status": "success"}
    except Exception as e:
        db.rollback()
        return {"status": "error", "message": str(e)}