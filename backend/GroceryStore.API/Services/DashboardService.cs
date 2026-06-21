using GroceryStore.API.Data;
using GroceryStore.API.DTOs;
using GroceryStore.API.Models;
using Microsoft.EntityFrameworkCore;

namespace GroceryStore.API.Services;

public class DashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardStatsDto> GetStatsAsync()
    {
        var today = DateTime.UtcNow.Date;
        var monthStart = new DateTime(today.Year, today.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        var products = await _context.Products.ToListAsync();
        var lowStock = products.Where(p => p.StockQuantity <= p.ReorderLevel && p.IsActive).ToList();

        var todayRevenue = await _context.Orders
            .Where(o => o.CreatedAt >= today && o.Status != OrderStatus.Cancelled)
            .SumAsync(o => o.TotalAmount);

        var monthlyRevenue = await _context.Orders
            .Where(o => o.CreatedAt >= monthStart && o.Status != OrderStatus.Cancelled)
            .SumAsync(o => o.TotalAmount);

        var recentOrders = await _context.Orders
            .Include(o => o.Customer)
            .OrderByDescending(o => o.CreatedAt)
            .Take(5)
            .Select(o => new RecentOrderDto(
                o.Id, o.OrderNumber, o.Customer.FullName, o.TotalAmount, o.Status.ToString(), o.CreatedAt))
            .ToListAsync();

        var lowStockItems = await _context.Products
            .Include(p => p.Category)
            .Where(p => p.StockQuantity <= p.ReorderLevel && p.IsActive)
            .OrderBy(p => p.StockQuantity)
            .Take(10)
            .Select(p => new LowStockProductDto(
                p.Id, p.Name, p.Sku, p.StockQuantity, p.ReorderLevel, p.Category.Name))
            .ToListAsync();

        return new DashboardStatsDto(
            TotalProducts: products.Count,
            ActiveProducts: products.Count(p => p.IsActive),
            LowStockProducts: lowStock.Count,
            TotalCustomers: await _context.Customers.CountAsync(),
            PendingOrders: await _context.Orders.CountAsync(o => o.Status == OrderStatus.Pending),
            TotalOrders: await _context.Orders.CountAsync(),
            TodayRevenue: todayRevenue,
            MonthlyRevenue: monthlyRevenue,
            RecentOrders: recentOrders,
            LowStockItems: lowStockItems);
    }
}
