from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine
from routers import auth, transactions
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from auth import get_current_user
from database import get_db
import schemas

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Personal Expense Tracker API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(transactions.router)

# Summary Endpoint
@app.get("/summary", response_model=schemas.SummaryResponse, tags=["Summary"])
def get_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    user_transactions = db.query(models.Transaction).filter(models.Transaction.user_id == current_user.id).all()
    
    total_income = sum(t.amount for t in user_transactions if t.type == models.TransactionType.income)
    total_expense = sum(t.amount for t in user_transactions if t.type == models.TransactionType.expense)
    balance = total_income - total_expense
    
    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "balance": balance
    }

@app.get("/")
def root():
    return {"message": "Welcome to the Personal Expense Tracker API"}
