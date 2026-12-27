using Microsoft.Azure.Cosmos;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Portfolio.Api.Data;

public class CosmosHealthCheck(Container container) : IHealthCheck
{
	public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
	{
		try
		{
			await container.ReadContainerAsync(cancellationToken: cancellationToken);
			return HealthCheckResult.Healthy("Cosmos DB is reachable.");
		}
		catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
		{
			return HealthCheckResult.Unhealthy("Cosmos DB is unreachable.", ex);
		}
	}
}