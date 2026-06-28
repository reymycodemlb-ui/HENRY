from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.user import User
from app.models.work import Work
from app.models.order import Order
from app.models.cart import CartItem

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db)):
    """Get overall platform statistics"""
    total_users = db.query(User).count()
    total_artisans = db.query(User).filter(User.role == "artisan").count()
    total_clients = db.query(User).filter(User.role == "client").count()
    total_works = db.query(Work).count()
    total_orders = db.query(Order).count()
    
    # Calculate total revenue
    total_revenue = db.query(func.sum(Order.total)).scalar() or 0
    
    return {
        "total_users": total_users,
        "total_artisans": total_artisans,
        "total_clients": total_clients,
        "total_works": total_works,
        "total_orders": total_orders,
        "total_revenue": total_revenue,
    }


@router.get("/stats/users-by-role")
def get_users_by_role(db: Session = Depends(get_db)):
    """Get users distribution by role"""
    artisans = db.query(User).filter(User.role == "artisan").count()
    clients = db.query(User).filter(User.role == "client").count()
    admins = db.query(User).filter(User.role == "admin").count()
    
    return {
        "artisans": artisans,
        "clients": clients,
        "admins": admins,
    }


@router.get("/stats/works-by-category")
def get_works_by_category(db: Session = Depends(get_db)):
    """Get works distribution by category"""
    from app.models.category import Category
    
    results = db.query(
        Category.name,
        func.count(Work.id).label('count')
    ).join(Work, Work.category_id == Category.id).group_by(Category.name).all()
    
    return {
        "categories": [{"name": r[0], "count": r[1]} for r in results]
    }


@router.get("/stats/monthly-revenue")
def get_monthly_revenue(db: Session = Depends(get_db)):
    """Get monthly revenue for the last 6 months"""
    from datetime import datetime, timedelta
    
    results = []
    for i in range(6):
        month_start = (datetime.now() - timedelta(days=30*i)).replace(day=1)
        month_end = (month_start + timedelta(days=32)).replace(day=1) - timedelta(days=1)
        
        revenue = db.query(func.sum(Order.total)).filter(
            Order.created_at >= month_start,
            Order.created_at <= month_end
        ).scalar() or 0
        
        results.append({
            "month": month_start.strftime("%b %Y"),
            "revenue": revenue
        })
    
    return {"monthly_revenue": list(reversed(results))}


@router.get("/stats/recent-orders")
def get_recent_orders(db: Session = Depends(get_db), limit: int = 10):
    """Get recent orders"""
    orders = db.query(Order).order_by(Order.created_at.desc()).limit(limit).all()
    
    return {
        "orders": [
            {
                "id": order.id,
                "total": order.total,
                "status": order.status,
                "created_at": order.created_at.isoformat(),
                "user_name": order.user.full_name if order.user else "Unknown",
            }
            for order in orders
        ]
    }


@router.get("/stats/top-artisans")
def get_top_artisans(db: Session = Depends(get_db), limit: int = 5):
    """Get top artisans by revenue"""
    from sqlalchemy import desc
    
    results = db.query(
        User.id,
        User.full_name,
        func.sum(Order.total).label('total_revenue')
    ).join(Order, Order.artisan_id == User.id).group_by(
        User.id, User.full_name
    ).order_by(desc('total_revenue')).limit(limit).all()
    
    return {
        "artisans": [
            {
                "id": r[0],
                "name": r[1],
                "revenue": r[2] or 0
            }
            for r in results
        ]
    }
