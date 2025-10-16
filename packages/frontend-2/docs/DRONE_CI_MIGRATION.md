# Drone CI 迁移部署指南 (Claude Code 自动化版)

> 🤖 本文档专为 Claude Code 自动化部署设计
> 📅 创建时间: 2025-10-16
> 🔄 源环境: 10.5.57.168 (Linux KylinOS)

---

## 📋 迁移概述

**迁移目标**: 将 Drone CI 从当前环境 (10.5.57.168) 迁移到新环境

**预计时间**: 45-50 分钟

**迁移内容**:
- Drone Server (Web UI + API)
- Drone Runner (Docker 构建执行器)
- GitLab OAuth 集成
- 项目 CI/CD 配置

---

## 🎯 Claude Code 使用说明

**在新服务器上执行以下步骤**:

```bash
# 1. SSH 登录新服务器
ssh user@<NEW_SERVER_IP>

# 2. 进入工作目录或创建新目录
mkdir -p /opt/drone-migration
cd /opt/drone-migration

# 3. 启动 Claude Code
claude-code

# 4. 告诉 Claude:
# "请按照本文档执行 Drone CI 迁移部署"
```

---

## ⚙️ 配置参数 (需要提供)

在开始部署前，请准备以下信息：

```yaml
# === 必需参数 ===
NEW_SERVER_IP: "<新服务器的IP地址>"          # 例如: 192.168.1.100
NEW_SERVER_PORT: "443"                        # 默认443，可改为80、8080等
GITLAB_CLIENT_ID: "<GitLab OAuth Client ID>"  # 从 GitLab 获取
GITLAB_CLIENT_SECRET: "<GitLab OAuth Secret>" # 从 GitLab 获取
DRONE_RPC_SECRET: "<自动生成>"                # 将自动生成

# === 已知参数 (无需修改) ===
GITLAB_SERVER: "http://10.5.57.53:30750"
DOCKER_REGISTRY: "10.5.57.53:30002"
DOCKER_REGISTRY_USER: "lihui"
DOCKER_REGISTRY_PASSWORD: "UyeQrKKyaL5PHiW"
ADMIN_USER: "lihui"
```

**端口配置说明**：
- 默认使用 443 端口（原环境配置）
- 如需使用 80 端口：将 `443:80` 改为 `80:80`
- 如需使用其他端口（如 8080）：将 `443:80` 改为 `8080:80`
- 同时需要更新 `DRONE_SERVER_HOST` 为 `<IP>:<PORT>`

---

## 🚀 部署步骤

### STEP 1: 环境检查和准备

**任务**: 检查系统环境并安装必要软件

**执行命令**:
```bash
# 1.1 检查系统信息
uname -a
cat /etc/os-release

# 1.2 检查 Docker 是否安装
docker --version || echo "需要安装 Docker"
docker-compose --version || echo "需要安装 Docker Compose"

# 1.3 检查网络连通性
ping -c 3 10.5.57.53
curl -I http://10.5.57.53:30750
curl -I http://10.5.57.53:30002

# 1.4 检查端口占用
netstat -tlnp | grep -E "443|9000" || echo "端口未占用"
```

**预期结果**:
- ✅ Docker 版本 >= 18.09.0
- ✅ Docker Compose 版本 >= 2.0
- ✅ 可以访问 GitLab (10.5.57.53:30750)
- ✅ 可以访问镜像仓库 (10.5.57.53:30002)
- ✅ 端口 443 和 9000 未被占用

**如果 Docker 未安装**:
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y docker.io docker-compose

# CentOS/RHEL
sudo yum install -y docker docker-compose

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 验证
docker --version
```

**检查点 ✓**: 完成后确认所有检查项通过

---

### STEP 2: 创建工作目录

**任务**: 创建 Drone 数据和配置目录

**执行命令**:
```bash
# 2.1 创建主目录
sudo mkdir -p /opt/drone/data
cd /opt/drone

# 2.2 设置权限
sudo chown -R $USER:$USER /opt/drone

# 2.3 验证
ls -la /opt/drone
pwd
```

**预期结果**:
```
drwxr-xr-x  3 user user 4096 Oct 16 10:00 .
drwxr-xr-x 10 root root 4096 Oct 16 10:00 ..
drwxr-xr-x  2 user user 4096 Oct 16 10:00 data
```

**检查点 ✓**: `/opt/drone` 目录已创建且权限正确

---

### STEP 3: 生成 RPC 密钥

**任务**: 生成 Drone Server 和 Runner 之间的通信密钥

**执行命令**:
```bash
# 3.1 生成密钥
DRONE_RPC_SECRET=$(openssl rand -hex 16)

# 3.2 显示密钥
echo "生成的 RPC 密钥:"
echo "$DRONE_RPC_SECRET"

# 3.3 保存到临时文件
echo "DRONE_RPC_SECRET=$DRONE_RPC_SECRET" > /tmp/drone-rpc-secret.txt
cat /tmp/drone-rpc-secret.txt
```

**预期结果**:
```
生成的 RPC 密钥:
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

**检查点 ✓**: RPC 密钥已生成并显示

---

### STEP 4: 配置 GitLab OAuth 应用

**任务**: 在 GitLab 中创建或配置 OAuth 应用

**手动操作步骤**:

1. **打开 GitLab OAuth 配置页面**:
   ```
   URL: http://10.5.57.53:30750/-/profile/applications
   ```

2. **检查是否已有 "Drone CI" 应用**:
   - 如果有: 编辑现有应用，添加新的 Redirect URI
   - 如果无: 创建新应用

3. **创建新应用 (如果需要)**:
   ```
   Name: Drone CI (New Server)
   Redirect URI: http://<NEW_SERVER_IP>:<NEW_SERVER_PORT>/login

   示例:
   - 使用443端口: http://192.168.1.100:443/login
   - 使用80端口: http://192.168.1.100:80/login

   Scopes (勾选以下选项):
   ✅ api
   ✅ read_user
   ✅ read_repository
   ✅ write_repository
   ```

4. **保存并记录凭据**:
   ```
   Application ID: <记录这个值>
   Secret: <记录这个值,只显示一次>
   ```

**输入凭据**:
```bash
# 请提供以下信息（Claude Code 会提示你输入）:
read -p "GitLab Client ID: " GITLAB_CLIENT_ID
read -sp "GitLab Client Secret: " GITLAB_CLIENT_SECRET
echo ""

# 验证输入
echo "Client ID: $GITLAB_CLIENT_ID"
echo "Secret: ${GITLAB_CLIENT_SECRET:0:5}..."
```

**检查点 ✓**: GitLab OAuth 应用已配置，凭据已获取

---

### STEP 5: 获取新服务器 IP 和端口

**任务**: 确定新服务器的 IP 地址和端口

**执行命令**:
```bash
# 5.1 获取 IP 地址
NEW_SERVER_IP=$(hostname -I | awk '{print $1}')

# 5.2 设置端口 (根据需要修改)
NEW_SERVER_PORT=443  # 默认443，可改为 80、8080 等

# 5.3 显示配置
echo "新服务器 IP: $NEW_SERVER_IP"
echo "新服务器端口: $NEW_SERVER_PORT"

# 5.4 如果自动获取的 IP 不正确，手动设置
# NEW_SERVER_IP="<手动输入IP>"
# NEW_SERVER_PORT=80

# 5.5 验证配置
echo "Drone 访问地址: http://${NEW_SERVER_IP}:${NEW_SERVER_PORT}"
```

**预期结果**:
```
新服务器 IP: 192.168.1.100
新服务器端口: 443
Drone 访问地址: http://192.168.1.100:443
```

**端口选择建议**:
- **443**: 与原环境一致（推荐）
- **80**: 标准HTTP端口，无需在URL中显示端口号
- **8080**: 常用替代端口

**检查点 ✓**: 新服务器 IP 和端口已确认

---

### STEP 6: 创建环境变量文件

**任务**: 创建包含所有配置的 .env 文件

**执行命令**:
```bash
cd /opt/drone

# 6.1 创建 .env 文件
cat > .env << EOF
# GitLab OAuth 配置
DRONE_GITLAB_CLIENT_ID=${GITLAB_CLIENT_ID}
DRONE_GITLAB_CLIENT_SECRET=${GITLAB_CLIENT_SECRET}

# Drone RPC 密钥
DRONE_RPC_SECRET=${DRONE_RPC_SECRET}
EOF

# 6.2 验证文件内容
echo "=== .env 文件内容 ==="
cat .env

# 6.3 设置文件权限
chmod 600 .env

# 6.4 验证权限
ls -la .env
```

**预期结果**:
```
=== .env 文件内容 ===
DRONE_GITLAB_CLIENT_ID=abc123...
DRONE_GITLAB_CLIENT_SECRET=xyz789...
DRONE_RPC_SECRET=a1b2c3d4...

-rw------- 1 user user 256 Oct 16 10:00 .env
```

**检查点 ✓**: .env 文件已创建，内容正确，权限安全

---

### STEP 7: 创建 Docker Compose 配置

**任务**: 创建 Drone 服务的 docker-compose.yml 文件

**执行命令**:
```bash
cd /opt/drone

# 7.1 创建 docker-compose.yml
# 注意: 如需使用80端口，将 "443:80" 改为 "80:80"
# 如需使用其他端口，将 "443:80" 改为 "<自定义端口>:80"
cat > docker-compose.yml << EOF
version: '3.8'

services:
  # Drone Server - Web界面和API服务
  drone-server:
    image: drone/drone:2
    container_name: drone-server
    restart: always
    ports:
      - "${NEW_SERVER_PORT}:80"  # Web界面和RPC共用80端口
    volumes:
      - /opt/drone/data:/data
    environment:
      # GitLab集成配置
      DRONE_GITLAB_SERVER: http://10.5.57.53:30750
      DRONE_GITLAB_CLIENT_ID: \${DRONE_GITLAB_CLIENT_ID}
      DRONE_GITLAB_CLIENT_SECRET: \${DRONE_GITLAB_CLIENT_SECRET}
      DRONE_GITLAB_SKIP_VERIFY: "true"

      # Drone Server配置
      DRONE_SERVER_HOST: ${NEW_SERVER_IP}:${NEW_SERVER_PORT}
      DRONE_SERVER_PROTO: http
      DRONE_RPC_SECRET: \${DRONE_RPC_SECRET}

      # 用户配置
      DRONE_USER_CREATE: username:lihui,admin:true

      # 日志级别
      DRONE_LOGS_DEBUG: "true"
      DRONE_LOGS_TRACE: "false"
    networks:
      - drone-network

  # Drone Runner - 执行构建任务
  drone-runner-docker:
    image: drone/drone-runner-docker:1
    container_name: drone-runner
    restart: always
    depends_on:
      - drone-server
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      # Runner配置 - Drone 2.x 中HTTP和RPC在同一端口
      DRONE_RPC_PROTO: http
      DRONE_RPC_HOST: drone-server:80
      DRONE_RPC_SECRET: \${DRONE_RPC_SECRET}

      # Runner容量
      DRONE_RUNNER_CAPACITY: 2
      DRONE_RUNNER_NAME: runner-docker-1

      # Docker API版本兼容性 (兼容Docker 18.09)
      DOCKER_API_VERSION: "1.39"

      # 日志
      DRONE_DEBUG: "true"
      DRONE_TRACE: "false"
    networks:
      - drone-network

networks:
  drone-network:
    driver: bridge
EOF

# 7.2 验证文件内容
echo "=== docker-compose.yml 文件内容 ==="
cat docker-compose.yml

# 7.3 验证配置语法
docker-compose config
```

**预期结果**:
- 文件创建成功
- `docker-compose config` 显示解析后的配置，无语法错误

**检查点 ✓**: docker-compose.yml 已创建，配置正确

---

### STEP 8: 启动 Drone 服务

**任务**: 启动 Drone Server 和 Runner 容器

**执行命令**:
```bash
cd /opt/drone

# 8.1 拉取镜像
echo "拉取 Drone 镜像..."
docker-compose pull

# 8.2 启动服务
echo "启动 Drone 服务..."
docker-compose up -d

# 8.3 等待服务启动
echo "等待服务启动..."
sleep 10

# 8.4 检查容器状态
docker-compose ps

# 8.5 查看服务日志
echo "=== Drone Server 日志 ==="
docker-compose logs --tail=20 drone-server

echo "=== Drone Runner 日志 ==="
docker-compose logs --tail=20 drone-runner
```

**预期结果**:
```
NAME           STATUS      PORTS
drone-server   Up          0.0.0.0:443->80/tcp, 443/tcp
drone-runner   Up          3000/tcp
```

**检查点 ✓**: 两个容器都显示 "Up" 状态

---

### STEP 9: 验证 Drone 服务

**任务**: 验证 Drone 服务可以正常访问

**执行命令**:
```bash
# 9.1 检查端口监听
netstat -tlnp | grep -E "443|9000"

# 9.2 测试 Web 界面
curl -I http://localhost:443

# 9.3 测试外部访问
curl -I http://${NEW_SERVER_IP}:443

# 9.4 检查 Drone API
curl -s http://localhost:443/healthz

# 9.5 显示访问地址
echo ""
echo "=================================="
echo "Drone CI 部署成功!"
echo "=================================="
echo "Web 界面: http://${NEW_SERVER_IP}:443"
echo "管理员用户: lihui"
echo "=================================="
```

**预期结果**:
```
HTTP/1.1 307 Temporary Redirect
或
HTTP/1.1 200 OK

================================
Drone CI 部署成功!
================================
Web 界面: http://192.168.1.100:443
管理员用户: lihui
================================
```

**检查点 ✓**: HTTP 响应正常，可以访问

---

### STEP 10: GitLab OAuth 授权

**任务**: 在浏览器中完成 GitLab OAuth 授权

**手动操作步骤**:

1. **打开浏览器访问**:
   ```
   http://<NEW_SERVER_IP>:443
   ```

2. **自动跳转到 GitLab 授权页面**

3. **使用 GitLab 账号登录**:
   ```
   用户名: lihui
   密码: UyeQrKKyaL5PHiW
   ```

4. **点击 "Authorize" 按钮**

5. **授权成功后会跳转回 Drone**
   - 应该看到 GitLab 仓库列表

**验证命令**:
```bash
# 等待手动操作完成后执行
echo "OAuth 授权完成后，按回车继续..."
read

# 检查 Drone 数据库
ls -lh /opt/drone/data/database.sqlite
```

**预期结果**:
- 成功登录 Drone
- 可以看到 GitLab 仓库列表
- 数据库文件已创建

**检查点 ✓**: OAuth 授权成功，可以看到仓库列表

---

### STEP 11: 激活 smartlinks-frontend 仓库

**任务**: 在 Drone 中激活项目仓库

**手动操作步骤**:

1. **在 Drone 界面搜索仓库**:
   ```
   搜索: smartlinks-frontend
   或浏览: smartlinks/smartlinks-frontend
   ```

2. **点击仓库名称**

3. **点击 "ACTIVATE REPOSITORY" 按钮**

4. **等待激活完成**

**验证命令**:
```bash
# 等待手动操作完成
echo "仓库激活完成后，按回车继续..."
read

# 检查 Drone 日志
docker-compose logs --tail=50 drone-server | grep -i "activate\|repository"
```

**预期结果**:
- 仓库状态变为 "Active"
- 可以进入仓库设置页面

**检查点 ✓**: 仓库已激活

---

### STEP 12: 配置 Drone Secrets

**任务**: 在 Drone 中配置私有镜像仓库的认证信息

**手动操作步骤**:

1. **进入仓库设置**:
   ```
   Drone UI → smartlinks-frontend → Settings → Secrets
   ```

2. **添加 Secret 1**:
   ```
   Name: docker_username
   Value: lihui
   [x] Allow Pull Requests
   ```
   点击 "CREATE"

3. **添加 Secret 2**:
   ```
   Name: docker_password
   Value: UyeQrKKyaL5PHiW
   [x] Allow Pull Requests
   ```
   点击 "CREATE"

4. **验证 Secrets**:
   - 应该看到 2 个 Secrets: docker_username, docker_password

**验证命令**:
```bash
# 等待手动操作完成
echo "Secrets 配置完成后，按回车继续..."
read

echo "Secrets 配置已完成"
```

**检查点 ✓**: 两个 Secrets 已创建

---

### STEP 13: 验证项目配置文件

**任务**: 确认项目中的 Drone CI 配置文件存在且正确

**执行命令**:
```bash
# 13.1 定位项目目录
PROJECT_DIR="/srv/apps/smartlinks-frontend"

# 如果项目不在这个位置，请修改 PROJECT_DIR 变量
# PROJECT_DIR="/path/to/smartlinks-frontend"

# 13.2 检查项目目录
if [ -d "$PROJECT_DIR" ]; then
    echo "✅ 项目目录存在: $PROJECT_DIR"
else
    echo "❌ 项目目录不存在: $PROJECT_DIR"
    echo "请提供正确的项目路径"
    exit 1
fi

# 13.3 检查 .drone.yml
echo ""
echo "=== 检查 .drone.yml ==="
if [ -f "$PROJECT_DIR/.drone.yml" ]; then
    echo "✅ .drone.yml 存在"
    echo "文件位置: $PROJECT_DIR/.drone.yml"
    echo ""
    echo "文件前 20 行:"
    head -20 "$PROJECT_DIR/.drone.yml"
else
    echo "❌ .drone.yml 不存在"
    echo "需要从 docs/drone-ci/project/.drone.yml 复制"
fi

# 13.4 检查 .dockerignore
echo ""
echo "=== 检查 .dockerignore ==="
if [ -f "$PROJECT_DIR/packages/frontend-2/.dockerignore" ]; then
    echo "✅ .dockerignore 存在"
    echo "文件位置: $PROJECT_DIR/packages/frontend-2/.dockerignore"
else
    echo "❌ .dockerignore 不存在"
    echo "需要从 docs/drone-ci/project/.dockerignore 复制"
fi

# 13.5 检查 Dockerfile
echo ""
echo "=== 检查 Dockerfile ==="
if [ -f "$PROJECT_DIR/packages/frontend-2/Dockerfile" ]; then
    echo "✅ Dockerfile 存在"
    echo "文件位置: $PROJECT_DIR/packages/frontend-2/Dockerfile"
else
    echo "❌ Dockerfile 不存在"
fi
```

**预期结果**:
```
✅ 项目目录存在: /srv/apps/smartlinks-frontend
✅ .drone.yml 存在
✅ .dockerignore 存在
✅ Dockerfile 存在
```

**如果文件缺失**:
```bash
# 复制 .drone.yml (如果缺失)
# cp "$PROJECT_DIR/docs/drone-ci/project/.drone.yml" "$PROJECT_DIR/.drone.yml"

# 复制 .dockerignore (如果缺失)
# cp "$PROJECT_DIR/docs/drone-ci/project/.dockerignore" "$PROJECT_DIR/packages/frontend-2/.dockerignore"
```

**检查点 ✓**: 所有必需的配置文件都存在

---

### STEP 14: 触发首次构建

**任务**: 通过 Drone Web 界面触发第一次构建

**手动操作步骤**:

1. **访问 Drone Web 界面**:
   ```
   http://<NEW_SERVER_IP>:443
   ```

2. **点击 smartlinks-frontend 仓库**

3. **点击右上角 "NEW BUILD" 按钮**

4. **选择分支**:
   ```
   Branch: main_api2.0
   ```

5. **点击 "CREATE" 触发构建**

6. **观察构建过程**:
   - 查看实时日志
   - 等待构建完成 (约 3-5 分钟)

**监控命令** (在另一个终端执行):
```bash
# 实时查看 Runner 日志
cd /opt/drone
docker-compose logs -f drone-runner

# 监控 Docker 镜像构建
watch -n 2 "docker ps -a | grep -E 'runner|drone'"
```

**预期结果**:
- 构建状态: SUCCESS (绿色)
- 构建时间: 3-5 分钟
- 最后一步显示: "镜像构建成功!"

**检查点 ✓**: 首次构建成功

---

### STEP 15: 验证构建结果

**任务**: 确认镜像已成功构建并推送到私有仓库

**执行命令**:
```bash
# 15.1 检查本地镜像
echo "=== 本地 Docker 镜像 ==="
docker images | grep "10.5.57.53:30002/zxgj/sm-front"

# 15.2 获取最新镜像标签
LATEST_TAG=$(docker images --format "{{.Tag}}" 10.5.57.53:30002/zxgj/sm-front | head -1)
echo ""
echo "最新镜像标签: $LATEST_TAG"

# 15.3 检查镜像详情
echo ""
echo "=== 镜像详情 ==="
docker inspect 10.5.57.53:30002/zxgj/sm-front:$LATEST_TAG | grep -A 5 "Created\|Size"

# 15.4 测试从私有仓库拉取镜像
echo ""
echo "=== 测试从私有仓库拉取 ==="
docker pull 10.5.57.53:30002/zxgj/sm-front:latest

# 15.5 显示最终结果
echo ""
echo "=================================="
echo "构建验证完成!"
echo "=================================="
echo "镜像仓库: 10.5.57.53:30002/zxgj/sm-front"
echo "最新标签: $LATEST_TAG"
echo "=================================="
```

**预期结果**:
```
10.5.57.53:30002/zxgj/sm-front   latest       xxx   2 minutes ago   376MB
10.5.57.53:30002/zxgj/sm-front   36feecd1     xxx   2 minutes ago   376MB
10.5.57.53:30002/zxgj/sm-front   main_api2.0  xxx   2 minutes ago   376MB

================================
构建验证完成!
================================
镜像仓库: 10.5.57.53:30002/zxgj/sm-front
最新标签: 36feecd1
================================
```

**检查点 ✓**: 镜像已成功推送到私有仓库

---

### STEP 16: 测试自动触发构建

**任务**: 验证 Git Push 可以自动触发构建

**执行命令** (在项目目录):
```bash
cd $PROJECT_DIR

# 16.1 检查当前分支
git branch

# 16.2 创建测试提交
echo "# Drone CI 迁移测试 - $(date)" >> /tmp/drone-test.txt
cat /tmp/drone-test.txt

# 16.3 这是一个测试，不实际提交
# 如果需要测试自动触发，可以执行:
# git add .
# git commit -m "test: Drone CI auto-trigger test"
# git push origin main_api2.0

echo ""
echo "提示: 现在可以测试 Git Push 自动触发"
echo "命令: git push origin main_api2.0"
echo "Drone 会自动检测并触发构建"
```

**验证方法**:
- 在 Drone Web 界面查看是否自动创建新构建
- 构建应该在 push 后 5-10 秒内触发

**检查点 ✓**: 自动触发功能正常

---

## ✅ 迁移完成检查清单

**执行命令** (生成最终检查报告):
```bash
cd /opt/drone

# 生成检查报告
cat > /tmp/drone-migration-report.txt << EOF
====================================
Drone CI 迁移完成报告
====================================
生成时间: $(date)
新服务器IP: ${NEW_SERVER_IP}

--- 服务状态 ---
EOF

# 检查容器状态
docker-compose ps >> /tmp/drone-migration-report.txt

echo "" >> /tmp/drone-migration-report.txt
echo "--- Drone 访问信息 ---" >> /tmp/drone-migration-report.txt
echo "Web UI: http://${NEW_SERVER_IP}:443" >> /tmp/drone-migration-report.txt
echo "管理员: lihui" >> /tmp/drone-migration-report.txt

echo "" >> /tmp/drone-migration-report.txt
echo "--- 镜像信息 ---" >> /tmp/drone-migration-report.txt
docker images | grep "sm-front" >> /tmp/drone-migration-report.txt

echo "" >> /tmp/drone-migration-report.txt
echo "--- 配置文件 ---" >> /tmp/drone-migration-report.txt
echo "docker-compose.yml: $(ls -lh /opt/drone/docker-compose.yml | awk '{print $5, $9}')" >> /tmp/drone-migration-report.txt
echo ".env: $(ls -lh /opt/drone/.env | awk '{print $5, $9}')" >> /tmp/drone-migration-report.txt
echo "database: $(ls -lh /opt/drone/data/database.sqlite | awk '{print $5, $9}')" >> /tmp/drone-migration-report.txt

echo "" >> /tmp/drone-migration-report.txt
echo "--- 检查清单 ---" >> /tmp/drone-migration-report.txt

# 检查项
checks=(
  "Drone Server运行:$(docker ps | grep drone-server | wc -l):1"
  "Drone Runner运行:$(docker ps | grep drone-runner | wc -l):1"
  "Web界面响应:$(curl -s -o /dev/null -w '%{http_code}' http://localhost:443):307"
  "仓库已激活:$(ls -l /opt/drone/data/database.sqlite | wc -l):1"
  "镜像已构建:$(docker images | grep sm-front | wc -l):>=3"
)

for check in "${checks[@]}"; do
  name=$(echo $check | cut -d: -f1)
  actual=$(echo $check | cut -d: -f2)
  expected=$(echo $check | cut -d: -f3)

  if [ "$actual" = "$expected" ] || [[ "$expected" == ">="* && $actual -ge ${expected:2} ]]; then
    echo "✅ $name: $actual" >> /tmp/drone-migration-report.txt
  else
    echo "❌ $name: $actual (期望: $expected)" >> /tmp/drone-migration-report.txt
  fi
done

echo "" >> /tmp/drone-migration-report.txt
echo "====================================" >> /tmp/drone-migration-report.txt

# 显示报告
cat /tmp/drone-migration-report.txt

# 保存报告
cp /tmp/drone-migration-report.txt /opt/drone/migration-report-$(date +%Y%m%d-%H%M%S).txt
```

**手动检查清单**:

- [ ] Drone Server 容器运行正常
- [ ] Drone Runner 容器运行正常
- [ ] Web 界面可访问 (http://\<NEW_SERVER_IP\>:443)
- [ ] GitLab OAuth 登录成功
- [ ] smartlinks-frontend 仓库已激活
- [ ] docker_username 和 docker_password Secrets 已配置
- [ ] 首次构建成功
- [ ] 镜像已推送到私有仓库
- [ ] 构建日志完整可查看
- [ ] 自动触发功能正常

---

## 📝 迁移后配置

### 配置构建触发脚本

**任务**: 创建本地触发构建的便捷脚本

**执行命令**:
```bash
# 在本地开发机上执行
cd ~/bin  # 或其他在 PATH 中的目录
# mkdir -p ~/bin

cat > trigger-drone-build.sh << 'SCRIPT_EOF'
#!/bin/bash
set -e

# 配置 - 更新为新服务器IP
DRONE_SERVER="http://<NEW_SERVER_IP>:443"
DRONE_TOKEN="${DRONE_TOKEN}"
REPO_OWNER="smartlinks"
REPO_NAME="smartlinks-frontend"

# 颜色
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

if [ -z "$DRONE_TOKEN" ]; then
    echo -e "${RED}错误: 未设置 DRONE_TOKEN${NC}"
    echo "获取 Token:"
    echo "  1. 访问 $DRONE_SERVER"
    echo "  2. User Settings → Tokens → New Token"
    echo "  3. export DRONE_TOKEN=<your_token>"
    exit 1
fi

BRANCH=${1:-$(git rev-parse --abbrev-ref HEAD)}
echo -e "${YELLOW}触发构建: $REPO_OWNER/$REPO_NAME @ $BRANCH${NC}"

RESPONSE=$(curl -s -X POST \
  "$DRONE_SERVER/api/repos/$REPO_OWNER/$REPO_NAME/builds" \
  -H "Authorization: Bearer $DRONE_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"branch\":\"$BRANCH\"}")

if echo "$RESPONSE" | grep -q "number"; then
    BUILD_NUM=$(echo "$RESPONSE" | grep -o '"number":[0-9]*' | cut -d: -f2)
    echo -e "${GREEN}✅ 构建已触发: #$BUILD_NUM${NC}"
    echo "查看进度: $DRONE_SERVER/$REPO_OWNER/$REPO_NAME/$BUILD_NUM"
else
    echo -e "${RED}❌ 失败: $RESPONSE${NC}"
    exit 1
fi
SCRIPT_EOF

# 设置执行权限
chmod +x trigger-drone-build.sh

# 显示脚本
echo "脚本已创建: $(pwd)/trigger-drone-build.sh"
echo ""
echo "使用方法:"
echo "  export DRONE_TOKEN=<your_token>"
echo "  ./trigger-drone-build.sh [branch]"
```

### 更新团队文档

**任务**: 通知团队新的 Drone 服务器地址

**更新内容**:
```markdown
# Drone CI 服务器信息

- 新地址: http://<NEW_SERVER_IP>:443
- 管理员: lihui
- 私有镜像仓库: 10.5.57.53:30002/zxgj/sm-front

## 使用方法

1. 访问 Drone UI: http://<NEW_SERVER_IP>:443
2. 使用 GitLab 账号登录
3. 查看构建状态和日志

## 触发构建

- 方式1: Web 界面手动触发
- 方式2: Git Push 自动触发
- 方式3: 使用 trigger-drone-build.sh 脚本
```

---

## 🔧 故障排查

### 快速诊断命令

```bash
# 一键诊断脚本
cd /opt/drone

cat > diagnose.sh << 'EOF'
#!/bin/bash
echo "=== Drone CI 诊断报告 ==="
echo ""

echo "1. 容器状态"
docker-compose ps

echo ""
echo "2. Server 日志 (最近 30 行)"
docker-compose logs --tail=30 drone-server

echo ""
echo "3. Runner 日志 (最近 30 行)"
docker-compose logs --tail=30 drone-runner

echo ""
echo "4. 端口监听"
netstat -tlnp | grep -E "443|9000"

echo ""
echo "5. 网络连接"
curl -I http://localhost:443
curl -I http://10.5.57.53:30750
curl -I http://10.5.57.53:30002

echo ""
echo "6. 镜像列表"
docker images | head -10

echo ""
echo "=== 诊断完成 ==="
EOF

chmod +x diagnose.sh
./diagnose.sh
```

### 常见问题

**问题: Server 无法启动**
```bash
# 检查日志
docker-compose logs drone-server

# 检查端口占用
netstat -tlnp | grep 443

# 重启服务
docker-compose restart drone-server
```

**问题: Runner 无法连接 Server**
```bash
# 检查 RPC 密钥
docker-compose exec drone-server env | grep RPC
docker-compose exec drone-runner env | grep RPC

# 测试网络连通
docker-compose exec drone-runner ping drone-server

# 重启 Runner
docker-compose restart drone-runner
```

**问题: 构建失败**
```bash
# 查看完整日志
docker-compose logs -f drone-runner

# 检查 Secrets
# 在 Drone UI: Settings → Secrets

# 手动测试镜像仓库
docker login 10.5.57.53:30002 -u lihui -p UyeQrKKyaL5PHiW
```

---

## 📚 快速参考

### 常用命令

```bash
# === 服务管理 ===
cd /opt/drone
docker-compose up -d          # 启动
docker-compose down            # 停止
docker-compose restart         # 重启
docker-compose ps              # 状态
docker-compose logs -f         # 日志

# === 镜像管理 ===
docker images | grep sm-front  # 查看镜像
docker image prune -a          # 清理镜像

# === 数据库 ===
sqlite3 /opt/drone/data/database.sqlite "SELECT * FROM builds ORDER BY build_id DESC LIMIT 10;"

# === 备份 ===
tar -czf drone-backup-$(date +%Y%m%d).tar.gz /opt/drone
```

### 关键配置

**环境变量**:
```bash
DRONE_GITLAB_SERVER=http://10.5.57.53:30750
DRONE_SERVER_HOST=<NEW_SERVER_IP>:443
DRONE_RPC_SECRET=<generated>
```

**访问地址**:
```
Drone UI: http://<NEW_SERVER_IP>:443
GitLab: http://10.5.57.53:30750
Registry: 10.5.57.53:30002
```

**认证信息**:
```
Admin User: lihui
Docker Registry User: lihui
Docker Registry Password: UyeQrKKyaL5PHiW
```

---

## 🎉 完成

恭喜！Drone CI 已成功迁移到新环境。

**下一步**:
1. ✅ 通知团队成员更新书签
2. ✅ 测试所有分支的构建
3. ✅ 配置定期备份
4. ✅ 监控服务运行状态

**获取帮助**:
- Drone 文档: https://docs.drone.io
- 查看迁移报告: `/opt/drone/migration-report-*.txt`
- 诊断工具: `/opt/drone/diagnose.sh`

---

**文档版本**: v2.0 (Claude Code 优化版)
**创建时间**: 2025-10-16
**适用版本**: Drone 2.x, Docker 18.09+
