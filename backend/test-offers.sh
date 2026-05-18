#!/bin/bash

# Test create offer
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImQ4NTdlNDUyLTQzYmMtNGE2Ny1iMTgxLWZkZDgyODFkOWQ4ZCIsImVtYWlsIjoiY29tcGFueUB0ZXN0LmNvbSIsInJvbGUiOiJDT01QQU5ZIiwiaWF0IjoxNzc0ODc2NjIyLCJleHAiOjE3NzU0ODE0MjJ9.g6OipsIpIkYIShhrSCN2QKYOsHxC5jHqbhWBry0J4lY"

echo "=== Testing Create Offer ==="
curl -s http://localhost:3000/api/company/offers \
  -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "jobTitle": "Senior Backend Engineer",
    "description": "Looking for an experienced backend engineer to build scalable systems",
    "location": "Algiers, Algeria",
    "type": "hybrid",
    "startDate": "2026-06-01",
    "endDate": "2026-11-30",
    "salary": 80000,
    "applicationDeadline": "2026-05-31",
    "requiredSkills": ["Node.js", "PostgreSQL", "Docker", "AWS"]
  }' | jq .

echo -e "\n=== Testing Get All Offers ==="
curl -s http://localhost:3000/api/offers | jq .

echo -e "\n=== Testing Get Company Offers ==="
curl -s http://localhost:3000/api/company/offers \
  -H "Authorization: Bearer $TOKEN" | jq .
