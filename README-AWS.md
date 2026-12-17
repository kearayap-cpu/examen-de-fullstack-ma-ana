# Asere Barbershop — Despliegue en AWS (desde cero)

## Qué incluye este paquete
- 3 microservicios Spring Boot (user, catalog, booking)
- Frontend React (build + Nginx)
- MySQL 8
- Docker + Docker Compose listo para EC2

---

## PASO 1 — Crear cuenta / entrar a AWS
1. Entra a https://aws.amazon.com
2. Inicia sesión (o crea cuenta Free Tier)

---

## PASO 2 — Crear una instancia EC2

1. Ve a **EC2 → Instances → Launch instances**
2. Configura así:
   - **Name**: `asere-barbershop`
   - **AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)
   - **Instance type**: `t2.medium` o `t3.medium` (recomendado).  
     Si quieres free tier estricto: `t2.micro` (puede quedar justo de RAM)
   - **Key pair**: crea uno nuevo (descarga el `.pem` y guárdalo)
   - **Network settings**:
     - Allow SSH (22) desde Mi IP
     - Allow HTTP (80) desde Anywhere (0.0.0.0/0)
     - Allow Custom TCP 8081, 8082, 8083 desde Anywhere (opcional, para Swagger)
   - Disco: 20–30 GB

3. Click **Launch instance**

---

## PASO 3 — Conectarte por SSH

En tu computador (Linux/Mac/WSL):

```bash
chmod 400 tu-clave.pem
ssh -i tu-clave.pem ubuntu@IP_PUBLICA_DE_LA_EC2
```

---

## PASO 4 — Instalar Docker en la EC2

Copia y pega estos comandos:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
sudo usermod -aG docker ubuntu
sudo systemctl enable docker
sudo systemctl start docker

# Cierra sesión y vuelve a entrar para que tome el grupo docker
exit
```

Vuelve a conectar por SSH:

```bash
ssh -i tu-clave.pem ubuntu@IP_PUBLICA_DE_LA_EC2
```

Verifica:

```bash
docker --version
docker compose version
```

---

## PASO 5 — Subir el proyecto a la EC2

### Opción A — Desde tu PC con SCP (recomendado)

En tu computador (donde está la carpeta `deploy`):

```bash
scp -i tu-clave.pem -r deploy ubuntu@IP_PUBLICA_DE_LA_EC2:~/
```

### Opción B — Con GitHub
Si subes el proyecto a un repo privado/público, en la EC2 haces:

```bash
git clone https://github.com/TU_USUARIO/asere-barbershop.git
cd asere-barbershop/deploy
```

---

## PASO 6 — Levantar todo

```bash
cd ~/deploy
docker compose up -d --build
```

La primera vez tarda varios minutos (descarga imágenes + compila los .jar).

Ver estado:

```bash
docker compose ps
docker compose logs -f
```

---

## PASO 7 — Probar

Abre en el navegador:

- **Frontend**: `http://IP_PUBLICA_DE_LA_EC2`
- **Swagger User**: `http://IP_PUBLICA_DE_LA_EC2:8083/swagger-ui.html`
- **Swagger Catalog**: `http://IP_PUBLICA_DE_LA_EC2:8081/swagger-ui.html`
- **Swagger Booking**: `http://IP_PUBLICA_DE_LA_EC2:8082/swagger-ui.html`

### Usuarios de prueba
| Rol       | Email               | Password     |
|-----------|---------------------|--------------|
| Admin     | admin@asere.cl      | admin123     |
| Vendedor  | vendedor@asere.cl   | vendedor123  |

---

## Comandos útiles

```bash
# Ver logs de un servicio
docker compose logs -f user-service

# Reiniciar todo
docker compose restart

# Bajar todo
docker compose down

# Bajar y borrar volúmenes (¡borra la BD!)
docker compose down -v
```

---

## Notas importantes

1. **Free Tier**: t2.micro tiene poca RAM. Si se cae, usa t2.medium / t3.small.
2. **Seguridad**: cambia la contraseña de MySQL (`asere123`) y el `JWT_SECRET` en producción real.
3. **Dominio**: más adelante puedes poner un dominio + Certificado SSL (Let's Encrypt) con Nginx.
4. **Costos**: apaga la instancia cuando no la uses (`Stop instance`) para no gastar.

---

## Arquitectura resultante

```
Internet
   │
   ▼
EC2 (Ubuntu)
   ├── Nginx (puerto 80)  → Frontend React
   ├── user-service       → :8083  (JWT + Roles)
   ├── catalog-service    → :8081
   ├── booking-service    → :8082
   └── MySQL 8            → :3306
```

¡Listo! Con esto tienes Asere Barbershop corriendo en AWS.


---

## Novedades de esta versión

- **Comuna en la reserva**: el cliente debe elegir de qué comuna viene (52 comunas de la RM + "Otra"). Se guarda en la cita y se ve en la columna *Comuna* del panel admin.
- **Admin puede agregar / editar / ocultar / eliminar productos y servicios** desde `/admin` (pestañas *Servicios* y *Productos*).
- **Seguridad**: `/admin` exige iniciar sesión con rol ADMIN, y el catalog-service rechaza (401/403) cualquier POST/PUT/PATCH/DELETE sin un JWT de ADMIN. Ambos servicios deben usar el mismo `JWT_SECRET` (ya está en el `docker-compose.yml`).
- `docker-compose.yml`: reinicio automático (`restart: unless-stopped`), límite de memoria de las JVM y MySQL accesible solo desde la propia EC2.
- `setup-ec2.sh`: instala Docker y crea 2 GB de swap.

### Atajo de despliegue

```bash
# En tu PC
scp -i tu-clave.pem -r deploy ubuntu@IP_PUBLICA:~/
ssh -i tu-clave.pem ubuntu@IP_PUBLICA

# En la EC2
cd ~/deploy && bash setup-ec2.sh
exit            # y vuelve a entrar por SSH
cd ~/deploy && docker compose up -d --build
```

Como Nginx ya hace de proxy, en el Security Group solo necesitas abrir **22 (Mi IP)** y **80**. Los puertos 8081-8083 puedes dejarlos cerrados.
Instancia recomendada: **t3.small o t3.medium** (t2.micro con 3 servicios Java + MySQL se queda sin memoria).
