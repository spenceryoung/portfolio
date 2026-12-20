using Microsoft.Azure.Cosmos;

namespace Portfolio.Api.Data;

public static class ContainerExtensions
{
	public static async Task<List<T>> QueryByTypeAsync<T>(this Container container, string type, string? orderBy = null, CancellationToken cancellationToken = default)
	{
		var sql = orderBy is null ? "SELECT * FROM c WHERE c.type = @type" : $"SELECT * FROM c WHERE c.type = @type ORDER BY c['{orderBy}']";
		var query = new QueryDefinition(sql).WithParameter("@type", type);
		var options = new QueryRequestOptions { PartitionKey = new PartitionKey(type) };

		var results = new List<T>();
		using var iterator = container.GetItemQueryIterator<T>(query, requestOptions: options);

		while (iterator.HasMoreResults)
		{
			var page = await iterator.ReadNextAsync(cancellationToken);
			results.AddRange(page);
		}

		return results;
	}
}