using Portfolio.Api.Features.Projects;
using Portfolio.Api.Features.Experience;
using Portfolio.Api.Features.Skills;
using Azure.Identity;
using Microsoft.Azure.Cosmos;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Portfolio.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
	options.AddDefaultPolicy(policy =>
	{
		var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
		policy.WithOrigins(origins).AllowAnyHeader().WithMethods("GET");
	});
});

builder.Services.ConfigureHttpJsonOptions(options =>
{
	options.SerializerOptions.DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull;
});

builder.Services.AddSingleton(_ =>
{
	var endpoint = builder.Configuration["Cosmos:Endpoint"] ?? throw new InvalidOperationException("Cosmos:Endpoint is not configured.");

	return new CosmosClient(endpoint, new DefaultAzureCredential(), new CosmosClientOptions
	{
		SerializerOptions = new CosmosSerializationOptions { PropertyNamingPolicy = CosmosPropertyNamingPolicy.CamelCase },
	});
});

builder.Services.AddSingleton(services =>
{
	var client = services.GetRequiredService<CosmosClient>();
	var databaseId = builder.Configuration["Cosmos:DatabaseId"] ?? throw new InvalidOperationException("Cosmos:DatabaseId is not configured.");
	var containerId = builder.Configuration["Cosmos:ContainerId"] ?? throw new InvalidOperationException("Cosmos:ContainerId is not configured.");

	return client.GetContainer(databaseId, containerId);
});

builder.Services.AddScoped<IProjectRepository, ProjectRepository>();
builder.Services.AddScoped<IRoleRepository, RoleRepository>();
builder.Services.AddScoped<ISkillRepository, SkillRepository>();

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
	options.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
	options.KnownIPNetworks.Clear();
	options.KnownProxies.Clear();
	options.ForwardLimit = 1;
});

builder.Services.AddRateLimiter(options =>
{
	options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

	options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
		RateLimitPartition.GetFixedWindowLimiter(
			partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
			factory: _ => new FixedWindowRateLimiterOptions
			{
				PermitLimit = 60,
				Window = TimeSpan.FromMinutes(1),
				QueueLimit = 0,
			}));
});

builder.Services.AddHealthChecks().AddCheck<CosmosHealthCheck>("cosmos");

var app = builder.Build();
app.UseForwardedHeaders();
app.UseCors();
app.UseRateLimiter();

app.MapHealthChecks("/health", new HealthCheckOptions
{
	ResponseWriter = (context, report) => context.Response.WriteAsJsonAsync(new { status = report.Status.ToString() }),
});
app.MapProjectEndpoints();
app.MapExperienceEndpoints();
app.MapSkillEndpoints();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
	app.MapOpenApi();
}

app.UseHttpsRedirection();
app.Run();
