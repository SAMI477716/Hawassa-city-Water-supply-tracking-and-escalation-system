FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY HawassaWaterService.sln ./
COPY services/api/src/Hawassa.Domain/Hawassa.Domain.csproj services/api/src/Hawassa.Domain/
COPY services/api/src/Hawassa.Infrastructure/Hawassa.Infrastructure.csproj services/api/src/Hawassa.Infrastructure/
COPY services/api/src/Hawassa.Api/Hawassa.Api.csproj services/api/src/Hawassa.Api/
RUN dotnet restore services/api/src/Hawassa.Api/Hawassa.Api.csproj
COPY services/api/src/Hawassa.Domain/ services/api/src/Hawassa.Domain/
COPY services/api/src/Hawassa.Infrastructure/ services/api/src/Hawassa.Infrastructure/
COPY services/api/src/Hawassa.Api/ services/api/src/Hawassa.Api/
RUN dotnet publish services/api/src/Hawassa.Api/Hawassa.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_URLS=http://0.0.0.0:8080
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Hawassa.Api.dll"]
