#!/bin/bash
set -e

AWS_REGION="ap-northeast-1"
AWS_ACCOUNT_ID="814636797925"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
BACKEND_REPO="${ECR_REGISTRY}/hdre/fileupload-backend"
FRONTEND_REPO="${ECR_REGISTRY}/hdre/fileupload-frontend"
TAG="latest"

echo "==> Logging in to Amazon ECR..."
aws ecr get-login-password --region ${AWS_REGION} | \
  docker login --username AWS --password-stdin ${ECR_REGISTRY}

echo "==> Building backend image (linux/amd64)..."
docker build --platform linux/amd64 -t ${BACKEND_REPO}:${TAG} ./backend

echo "==> Building frontend image (linux/amd64)..."
docker build --platform linux/amd64 -t ${FRONTEND_REPO}:${TAG} ./frontend

echo "==> Pushing backend image to ECR..."
docker push ${BACKEND_REPO}:${TAG}

echo "==> Pushing frontend image to ECR..."
docker push ${FRONTEND_REPO}:${TAG}

echo "==> Done. Images pushed:"
echo "    ${BACKEND_REPO}:${TAG}"
echo "    ${FRONTEND_REPO}:${TAG}"
