namespace GroceryStore.API.DTOs;

public record LoginRequest(string Username, string Password);

public record LoginResponse(string Token, string Username, string FullName, string Role);

public record CategoryDto(int Id, string Name, string? Description, int ProductCount);
public record CreateCategoryRequest(string Name, string? Description);
public record UpdateCategoryRequest(string Name, string? Description);

public record ProductDto(
    int Id,
    string Name,
    string? Description,
    string Sku,
    decimal Price,
    int StockQuantity,
    int ReorderLevel,
    string Unit,
    bool IsActive,
    int CategoryId,
    string CategoryName);

public record CreateProductRequest(
    string Name,
    string? Description,
    string Sku,
    decimal Price,
    int StockQuantity,
    int ReorderLevel,
    string Unit,
    int CategoryId);

public record UpdateProductRequest(
    string Name,
    string? Description,
    string Sku,
    decimal Price,
    int StockQuantity,
    int ReorderLevel,
    string Unit,
    bool IsActive,
    int CategoryId);

public record StockUpdateRequest(int Quantity, string? Reason);

public record CustomerDto(
    int Id,
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string? Address,
    string? City,
    int OrderCount);

public record CreateCustomerRequest(
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string? Address,
    string? City);

public record UpdateCustomerRequest(
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string? Address,
    string? City);

public record OrderItemDto(int Id, int ProductId, string ProductName, int Quantity, decimal UnitPrice, decimal Subtotal);

public record OrderDto(
    int Id,
    string OrderNumber,
    int CustomerId,
    string CustomerName,
    string Status,
    decimal TotalAmount,
    string? ShippingAddress,
    string? Notes,
    DateTime CreatedAt,
    List<OrderItemDto> Items);

public record CreateOrderRequest(
    int CustomerId,
    string? ShippingAddress,
    string? Notes,
    List<CreateOrderItemRequest> Items);

public record CreateOrderItemRequest(int ProductId, int Quantity);

public record UpdateOrderStatusRequest(string Status);

public record DashboardStatsDto(
    int TotalProducts,
    int ActiveProducts,
    int LowStockProducts,
    int TotalCustomers,
    int PendingOrders,
    int TotalOrders,
    decimal TodayRevenue,
    decimal MonthlyRevenue,
    List<RecentOrderDto> RecentOrders,
    List<LowStockProductDto> LowStockItems);

public record RecentOrderDto(int Id, string OrderNumber, string CustomerName, decimal TotalAmount, string Status, DateTime CreatedAt);

public record LowStockProductDto(int Id, string Name, string Sku, int StockQuantity, int ReorderLevel, string CategoryName);
