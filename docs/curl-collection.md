# Reelmark Backend cURL Collection

All backend endpoints are exposed through the frontend reverse proxy at
`http://localhost:8080/api`. Browser cookies are not required; protected endpoints only
need the JWT bearer token returned by login.

## Variables

Set these values once in the terminal:

```bash
export BASE_URL='http://localhost:8080'
export TOKEN='paste-jwt-from-login-response-here'
```

If `jq` is installed, login and set `TOKEN` automatically:

```bash
export TOKEN=$(curl -fsS \
  -X POST \
  -H 'Content-Type: application/json' \
  -d '{"email":"reviewer@example.com","password":"Movie123!"}' \
  "$BASE_URL/api/auth/login" | jq -r '.data.token')
```

## Health

### Health check and mandatory response header

```bash
curl -i \
  "$BASE_URL/api/health"
```

Expected status: `200 OK`. The headers must include:

```text
X-Test-Header: ayylmao
```

## Authentication

### Login successfully

```bash
curl -i \
  -X POST \
  -H 'Content-Type: application/json' \
  -d '{"email":"reviewer@example.com","password":"Movie123!"}' \
  "$BASE_URL/api/auth/login"
```

Expected status: `200 OK`.

### Login with an incorrect password

```bash
curl -i \
  -X POST \
  -H 'Content-Type: application/json' \
  -d '{"email":"reviewer@example.com","password":"wrong-password"}' \
  "$BASE_URL/api/auth/login"
```

Expected status: `401 Unauthorized`, code `INVALID_CREDENTIALS`.

### Login with missing input

```bash
curl -i \
  -X POST \
  -H 'Content-Type: application/json' \
  -d '{"email":"reviewer@example.com"}' \
  "$BASE_URL/api/auth/login"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

### Login with an invalid email

```bash
curl -i \
  -X POST \
  -H 'Content-Type: application/json' \
  -d '{"email":"not-an-email","password":"Movie123!"}' \
  "$BASE_URL/api/auth/login"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

## Top Movies

### Get curated Top Movies

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/top"
```

Expected status: `200 OK`.

## Movie Search

### Search movies

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=home&page=1"
```

Expected status: `200 OK` with `data` and `pagination`.

### Open the next search page

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=home&page=2"
```

Expected status: `200 OK`, with `pagination.page` equal to `2`.

### Search with no matches

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=zzzzzzzzzzxxyy&page=1"
```

Expected status: `200 OK`, with an empty `data` array. No matches is not an error.

### Search term that is too broad

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=me&page=1"
```

Expected status: `422 Unprocessable Entity`, code `SEARCH_TOO_BROAD`.

### Search term that is too short

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=a&page=1"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

### Invalid page number

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/search?q=home&page=0"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

## Movie Detail

### Get movie detail and current user's score

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/tt0111161"
```

Expected status: `200 OK`. The response contains `data.movie` and `data.myScore`.

### Movie rejected or unavailable at the provider

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/tt0000000"
```

OMDb currently responds with `Error getting data.` for this identifier, so the normalized
response is `502 Bad Gateway`, code `OMDB_ERROR`. If OMDb returns its explicit
`Movie not found` response, the backend normalizes it as `404 MOVIE_NOT_FOUND`.

### Invalid IMDb ID format

```bash
curl -i \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/movies/not-an-imdb-id"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

## Movie Score

The same `PUT` endpoint creates a score when none exists and updates the existing score
for the authenticated user and IMDb ID.

### Create a score

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"score":8}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `200 OK`.

### Update the score

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"score":9}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `200 OK`. The existing row is updated rather than duplicated.

### Score below the allowed range

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"score":0}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

### Score above the allowed range

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"score":11}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

### Non-integer score

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"score":8.5}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

### Missing score

```bash
curl -i \
  -X PUT \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{}' \
  "$BASE_URL/api/movies/tt0111161/score"
```

Expected status: `400 Bad Request`, code `VALIDATION_ERROR`.

## Authentication Failures

### Protected endpoint without a token

```bash
curl -i \
  "$BASE_URL/api/movies/search?q=home&page=1"
```

Expected status: `401 Unauthorized`, code `UNAUTHORIZED`.

### Protected endpoint with an invalid token

```bash
curl -i \
  -H 'Authorization: Bearer invalid-token' \
  "$BASE_URL/api/movies/search?q=home&page=1"
```

Expected status: `401 Unauthorized`, code `UNAUTHORIZED`.

## Unknown Route

```bash
curl -i \
  "$BASE_URL/api/does-not-exist"
```

Expected status: `404 Not Found`, code `NOT_FOUND`.
