#!/usr/bin/env bash
# Ejecutar UNA VEZ en la EC2 (Ubuntu 22.04):  bash setup-ec2.sh
set -e

echo ">> Instalando Docker..."
sudo apt-get update -y
sudo apt-get install -y docker.io docker-compose-v2 git
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

# Swap de 2 GB: evita que Java/MySQL se caigan por falta de RAM (clave en t2/t3.small o micro)
if ! swapon --show | grep -q swapfile; then
  echo ">> Creando swap de 2GB..."
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo ">> Listo. Cierra sesión SSH, vuelve a entrar y ejecuta:  cd ~/deploy && docker compose up -d --build"
