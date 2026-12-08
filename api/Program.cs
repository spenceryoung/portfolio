using Portfolio.Api.Features.Projects;
using Portfolio.Api.Features.Experience;
using Portfolio.Api.Features.Skills;
using Azure.Identity;
using Microsoft.Azure.Cosmos;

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

var app = builder.Build();
app.UseCors();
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
