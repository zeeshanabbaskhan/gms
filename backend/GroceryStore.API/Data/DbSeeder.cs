using GroceryStore.API.Data;
using GroceryStore.API.Models;
using Microsoft.EntityFrameworkCore;

namespace GroceryStore.API.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        if (await context.AdminUsers.AnyAsync())
            return;

        context.AdminUsers.Add(new AdminUser
        {
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
            FullName = "Store Administrator",
            Role = "Admin"
        });

        var categories = new[]
        {
            new Category { Name = "Fruits & Vegetables", Description = "Fresh produce" },
            new Category { Name = "Dairy & Eggs", Description = "Milk, cheese, yogurt, eggs" },
            new Category { Name = "Bakery", Description = "Bread, pastries, cakes" },
            new Category { Name = "Beverages", Description = "Juices, sodas, water" },
            new Category { Name = "Pantry", Description = "Rice, pasta, canned goods" },
            new Category { Name = "Meat & Seafood", Description = "Fresh and frozen proteins" }
        };
        context.Categories.AddRange(categories);
        await context.SaveChangesAsync();

        var products = new[]
        {
            new Product { Name = "Organic Bananas", Sku = "FRU-001", Price = 1.29m, StockQuantity = 150, Unit = "lb", CategoryId = categories[0].Id },
            new Product { Name = "Fresh Spinach", Sku = "FRU-002", Price = 2.49m, StockQuantity = 80, Unit = "bunch", CategoryId = categories[0].Id },
            new Product { Name = "Whole Milk", Sku = "DAI-001", Price = 3.99m, StockQuantity = 60, Unit = "gallon", CategoryId = categories[1].Id },
            new Product { Name = "Free Range Eggs", Sku = "DAI-002", Price = 4.99m, StockQuantity = 45, Unit = "dozen", CategoryId = categories[1].Id },
            new Product { Name = "Sourdough Bread", Sku = "BAK-001", Price = 4.49m, StockQuantity = 30, Unit = "loaf", CategoryId = categories[2].Id },
            new Product { Name = "Orange Juice", Sku = "BEV-001", Price = 3.29m, StockQuantity = 55, Unit = "64oz", CategoryId = categories[3].Id },
            new Product { Name = "Basmati Rice", Sku = "PAN-001", Price = 8.99m, StockQuantity = 40, Unit = "5lb bag", CategoryId = categories[4].Id },
            new Product { Name = "Chicken Breast", Sku = "MEA-001", Price = 6.99m, StockQuantity = 25, ReorderLevel = 15, Unit = "lb", CategoryId = categories[5].Id },
            new Product { Name = "Atlantic Salmon", Sku = "MEA-002", Price = 12.99m, StockQuantity = 8, ReorderLevel = 10, Unit = "lb", CategoryId = categories[5].Id }
        };
        context.Products.AddRange(products);

        var customers = new[]
        {
            new Customer { FirstName = "John", LastName = "Smith", Email = "john.smith@email.com", Phone = "555-0101", Address = "123 Oak St", City = "Springfield" },
            new Customer { FirstName = "Sarah", LastName = "Johnson", Email = "sarah.j@email.com", Phone = "555-0102", Address = "456 Maple Ave", City = "Springfield" },
            new Customer { FirstName = "Mike", LastName = "Williams", Email = "mike.w@email.com", Phone = "555-0103", Address = "789 Pine Rd", City = "Riverside" }
        };
        context.Customers.AddRange(customers);
        await context.SaveChangesAsync();

        var order1 = new Order
        {
            OrderNumber = "ORD-20250621-001",
            CustomerId = customers[0].Id,
            Status = OrderStatus.Delivered,
            ShippingAddress = "123 Oak St, Springfield",
            TotalAmount = 15.76m,
            CreatedAt = DateTime.UtcNow.AddDays(-5)
        };
        order1.Items.Add(new OrderItem { ProductId = products[0].Id, Quantity = 2, UnitPrice = products[0].Price });
        order1.Items.Add(new OrderItem { ProductId = products[2].Id, Quantity = 1, UnitPrice = products[2].Price });
        order1.Items.Add(new OrderItem { ProductId = products[4].Id, Quantity = 1, UnitPrice = products[4].Price });

        var order2 = new Order
        {
            OrderNumber = "ORD-20250621-002",
            CustomerId = customers[1].Id,
            Status = OrderStatus.Processing,
            ShippingAddress = "456 Maple Ave, Springfield",
            TotalAmount = 22.47m,
            CreatedAt = DateTime.UtcNow.AddDays(-1)
        };
        order2.Items.Add(new OrderItem { ProductId = products[3].Id, Quantity = 1, UnitPrice = products[3].Price });
        order2.Items.Add(new OrderItem { ProductId = products[5].Id, Quantity = 2, UnitPrice = products[5].Price });
        order2.Items.Add(new OrderItem { ProductId = products[6].Id, Quantity = 1, UnitPrice = products[6].Price });

        var order3 = new Order
        {
            OrderNumber = "ORD-20250621-003",
            CustomerId = customers[2].Id,
            Status = OrderStatus.Pending,
            ShippingAddress = "789 Pine Rd, Riverside",
            TotalAmount = 19.98m,
            CreatedAt = DateTime.UtcNow
        };
        order3.Items.Add(new OrderItem { ProductId = products[7].Id, Quantity = 2, UnitPrice = products[7].Price });
        order3.Items.Add(new OrderItem { ProductId = products[1].Id, Quantity = 2, UnitPrice = products[1].Price });

        context.Orders.AddRange(order1, order2, order3);
        await context.SaveChangesAsync();
    }
}
