# Drone CI 完整部署指南

> 📍 **部署环境**: Linux虚拟机 10.5.57.168
> 🎯 **目标**: 实现Docker镜像自动构建和推送
> ⏱️ **预计时间**: 35-40分钟

---

## 📋 目录结构

```
docs/drone-ci/
├── DEPLOYMENT_GUIDE.md          # 本文档（完整部署指南）
├── server/                      # Drone服务端配置
│   ├── docker-compose.yml       # Drone Server + Runner
│   └── .env.example             # 环境变量模板
├── project/                     # 项目CI配置
│   ├── .drone.yml               # CI流水线配置
│   └── .dockerignore            # Docker构建优化
└── scripts/                     # 辅助脚本
    └── trigger-build.sh         # 本地触发构建脚本
```

---

## 🚀 部署步骤

### 阶段1: 准备工作（5分钟）

#### 1.1 SSH登录虚拟机
```bash
ssh user@10.5.57.168
```

#### 1.2 创建工作目录
```bash
# 创建Drone数据目录
sudo mkdir -p /opt/drone/data
cd /opt/drone
```

#### 1.3 生成RPC密钥
```bash
# 生成Drone Server和Runner之间的通信密钥
openssl rand -hex 16

# 输出示例: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
# ⚠️ 记下这个密钥，后面会用到
```

---

### 阶段2: 配置GitLab OAuth（10分钟）

#### 2.1 在GitLab中创建OAuth应用

1. **访问GitLab管理后台**
   ```
   http://10.5.57.53:30750/admin/applications
   ```

2. **创建新应用**（如果你是lihui用户，也可以在个人设置中创建）
   - 个人用户路径：`http://10.5.57.53:30750/-/profile/applications`
   - 点击 "New Application"

3. **填写应用信息**
   ```
   Name: Drone CI
   Redirect URI: http://10.5.57.168:443/login
   Scopes:
     ✅ api
     ✅ read_user
     ✅ read_repository
     ✅ write_repository
   ```

4. **保存并记录**
   - Application ID (Client ID): `xxxxxx`
   - Secret: `yyyyyy`
   - ⚠️ Secret只显示一次，务必保存

#### 2.2 创建Drone环境变量文件

```bash
cd /opt/drone

# 创建.env文件
cat > .env << 'EOF'
# GitLab OAuth配置
DRONE_GITLAB_CLIENT_ID=你的Client_ID
DRONE_GITLAB_CLIENT_SECRET=你的Secret

# Drone RPC密钥（步骤1.3生成的）
DRONE_RPC_SECRET=你的RPC密钥
EOF

# 示例（替换成你的实际值）:
# DRONE_GITLAB_CLIENT_ID=abc123def456
# DRONE_GITLAB_CLIENT_SECRET=xyz789uvw456
# DRONE_RPC_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

---

### 阶段3: 部署Drone服务（5分钟）

#### 3.1 复制docker-compose.yml文件

```bash
# 在虚拟机上创建配置文件
cd /opt/drone

# 复制以下内容到 docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  # Drone Server - Web界面和API服务
  drone-server:
    image: drone/drone:2
    container_name: drone-server
    restart: always
    ports:
      - "443:80"  # Web界面端口
      - "9000:9000"  # gRPC端口（Server和Runner通信）
    volumes:
      - /opt/drone/data:/data
    environment:
      # GitLab集成配置
      DRONE_GITLAB_SERVER: http://10.5.57.53:30750
      DRONE_GITLAB_CLIENT_ID: ${DRONE_GITLAB_CLIENT_ID}
      DRONE_GITLAB_CLIENT_SECRET: ${DRONE_GITLAB_CLIENT_SECRET}
      DRONE_GITLAB_SKIP_VERIFY: "true"  # 跳过SSL验证（自签名证书）

      # Drone Server配置
      DRONE_SERVER_HOST: 10.5.57.168:443
      DRONE_SERVER_PROTO: http
      DRONE_RPC_SECRET: ${DRONE_RPC_SECRET}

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
      # Runner配置
      DRONE_RPC_PROTO: http
      DRONE_RPC_HOST: drone-server:9000
      DRONE_RPC_SECRET: ${DRONE_RPC_SECRET}

      # Runner容量
      DRONE_RUNNER_CAPACITY: 2
      DRONE_RUNNER_NAME: runner-docker-1

      # 日志
      DRONE_DEBUG: "true"
      DRONE_TRACE: "false"
    networks:
      - drone-network

networks:
  drone-network:
    driver: bridge
EOF
```

#### 3.2 启动Drone服务

```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 检查服务状态
docker-compose ps

# 应该看到两个容器都是 Up 状态:
# drone-server    Up
# drone-runner    Up
```

#### 3.3 验证服务

```bash
# 检查端口
netstat -tlnp | grep 443

# 应该看到:
# tcp  0  0  0.0.0.0:443  0.0.0.0:*  LISTEN  xxx/docker-proxy
```

---

### 阶段4: 配置Drone（5分钟）

#### 4.1 访问Drone Web界面

1. **打开浏览器访问**
   ```
   http://10.5.57.168:443
   ```

2. **首次访问会跳转到GitLab授权页面**
   - 使用GitLab账号登录（lihui/UyeQrKKyaL5PHiW）
   - 点击 "Authorize" 授权

3. **授权成功后会跳转回Drone**
   - 你会看到GitLab的仓库列表

#### 4.2 激活smartlinks-frontend仓库

1. **在Drone界面搜索仓库**
   - 搜索: `smartlinks-frontend`

2. **点击仓库，进入设置**
   - 点击 "ACTIVATE REPOSITORY"

3. **配置Secrets（重要！）**
   - 点击 "Settings" → "Secrets"
   - 添加以下Secrets:

   ```
   Name: docker_username
   Value: lihui

   Name: docker_password
   Value: UyeQrKKyaL5PHiW
   ```

   这些是私有镜像仓库的认证信息

4. **保存设置**

---

### 阶段5: 项目配置（10分钟）

#### 5.1 复制配置文件到项目

在你的**本地开发机**或**虚拟机上的项目目录**执行：

```bash
# 进入项目根目录
cd /path/to/smartlinks-frontend

# 复制.drone.yml到项目根目录
cp docs/drone-ci/project/.drone.yml .drone.yml

# 复制.dockerignore到packages/frontend-2/
cp docs/drone-ci/project/.dockerignore packages/frontend-2/.dockerignore

# 查看文件
ls -la .drone.yml
ls -la packages/frontend-2/.dockerignore
```

#### 5.2 提交配置到GitLab

```bash
# 添加文件
git add .drone.yml packages/frontend-2/.dockerignore

# 提交
git commit -m "feat: Add Drone CI configuration"

# 推送到GitLab
git push origin main_api2.0
```

---

### 阶段6: 首次构建（5分钟）

#### 6.1 方式1: Web界面触发（推荐）

1. **访问Drone**
   ```
   http://10.5.57.168:443
   ```

2. **点击smartlinks-frontend仓库**

3. **点击右上角 "NEW BUILD" 按钮**
   - 选择分支: `main_api2.0`
   - 点击 "CREATE"

4. **查看构建进度**
   - 实时查看构建日志
   - 等待构建完成（约3-5分钟）

#### 6.2 方式2: 命令行触发（可选）

```bash
# 在本地开发机上

# 1. 获取Drone Token
# 访问 http://10.5.57.168:443
# 右上角头像 → User Settings → Tokens → New Token
# 复制生成的Token

# 2. 设置环境变量
export DRONE_TOKEN=你的token

# 3. 执行触发脚本
chmod +x docs/drone-ci/scripts/trigger-build.sh
./docs/drone-ci/scripts/trigger-build.sh main_api2.0
```

#### 6.3 验证构建结果

```bash
# 在虚拟机上检查镜像
docker images | grep sm-front

# 应该看到:
# 10.5.57.53:30002/zxgj/sm-front  latest      xxx   xxx   xxx
# 10.5.57.53:30002/zxgj/sm-front  xxxxxxxx    xxx   xxx   xxx
```

---

## ✅ 部署完成检查清单

- [ ] Drone Server正常运行 (`docker ps | grep drone-server`)
- [ ] Drone Runner正常运行 (`docker ps | grep drone-runner`)
- [ ] GitLab OAuth配置成功（可以登录Drone）
- [ ] smartlinks-frontend仓库已激活
- [ ] docker_username和docker_password secrets已配置
- [ ] .drone.yml已提交到项目
- [ ] 首次构建成功
- [ ] 镜像已推送到私有仓库

---

## 📖 日常使用

### 触发构建

**方式1: Web界面（推荐）**
```
1. 访问 http://10.5.57.168:443
2. 点击仓库
3. 点击 "NEW BUILD"
4. 选择分支，点击 "CREATE"
```

**方式2: Git Push自动触发**
```bash
git add .
git commit -m "your changes"
git push

# Drone会自动检测到push并触发构建
```

**方式3: 命令行触发**
```bash
export DRONE_TOKEN=你的token
./docs/drone-ci/scripts/trigger-build.sh main_api2.0
```

### 查看构建日志

```bash
# 在虚拟机上
cd /opt/drone
docker-compose logs -f drone-runner

# 或访问Web界面查看
```

### 查看构建的镜像

```bash
# 在虚拟机上
docker images | grep sm-front
```

---

## 🔧 故障排查

### 问题1: Drone Server无法访问

**症状**: 浏览器访问 http://10.5.57.168:443 无响应

**排查步骤**:
```bash
# 1. 检查容器状态
docker ps | grep drone

# 2. 检查端口
netstat -tlnp | grep 443

# 3. 查看日志
docker logs drone-server

# 4. 检查防火墙
sudo iptables -L -n | grep 443

# 5. 如果443端口被占用，修改docker-compose.yml
# 将 "443:80" 改为 "8090:80"
# 然后重启: docker-compose down && docker-compose up -d
```

### 问题2: GitLab OAuth授权失败

**症状**: 点击授权后返回错误

**解决方案**:
```bash
# 1. 检查GitLab OAuth配置
# 确保Redirect URI是: http://10.5.57.168:443/login

# 2. 检查.env文件
cat /opt/drone/.env

# 3. 重新创建GitLab OAuth应用
# 删除旧的，创建新的

# 4. 更新.env并重启Drone
docker-compose down
docker-compose up -d
```

### 问题3: 构建失败 - 无法推送镜像

**症状**: 构建日志显示 "unauthorized" 或 "access denied"

**解决方案**:
```bash
# 1. 检查Drone Secrets配置
# 访问 http://10.5.57.168:443
# Settings → Secrets
# 确认 docker_username 和 docker_password 正确

# 2. 手动测试镜像仓库连接
docker login 10.5.57.53:30002 -u lihui -p UyeQrKKyaL5PHiW

# 3. 如果仓库需要HTTPS，在.drone.yml中添加:
# settings:
#   insecure: true
```

### 问题4: 构建超时

**症状**: 构建超过10分钟仍未完成

**解决方案**:
```bash
# 1. 检查网络连接
# yarn安装依赖可能很慢，检查npm镜像源

# 2. 增加Runner超时时间
# 在docker-compose.yml的runner部分添加:
# environment:
#   DRONE_RUNNER_MAX_PROCS: 1
#   DRONE_TIMEOUT: 30m

# 3. 优化Dockerfile
# 使用多阶段构建缓存
```

### 问题5: Runner无法连接Server

**症状**: Runner日志显示 "cannot connect to server"

**解决方案**:
```bash
# 1. 检查RPC密钥一致性
# Server和Runner的DRONE_RPC_SECRET必须相同

# 2. 检查网络
docker exec -it drone-runner ping drone-server

# 3. 重启服务
docker-compose restart
```

---

## 🔄 维护操作

### 更新Drone版本

```bash
cd /opt/drone

# 拉取最新镜像
docker-compose pull

# 重启服务
docker-compose down
docker-compose up -d
```

### 清理旧的构建缓存

```bash
# 清理Docker缓存
docker system prune -a

# 清理Drone数据（谨慎！）
# rm -rf /opt/drone/data/*
```

### 备份Drone数据

```bash
# 备份配置和数据
tar -czf drone-backup-$(date +%Y%m%d).tar.gz /opt/drone
```

### 查看Drone数据库

```bash
# Drone使用SQLite存储数据
sqlite3 /opt/drone/data/database.sqlite

# 查看构建记录
# sqlite> SELECT * FROM builds LIMIT 10;
```

---

## 📚 高级配置

### 配置钉钉通知

在 `.drone.yml` 中添加通知步骤：

```yaml
- name: notify-dingtalk
  image: guoxudongdocker/drone-dingtalk
  settings:
    token:
      from_secret: dingtalk_token
    type: markdown
    message_color: true
    message_pic: true
  when:
    status: [success, failure]
```

### 配置多环境构建

修改 `.drone.yml`:

```yaml
---
kind: pipeline
name: build-dev
steps:
  - name: build
    image: plugins/docker
    settings:
      build_args:
        - NODE_ENV=development

---
kind: pipeline
name: build-prod
steps:
  - name: build
    image: plugins/docker
    settings:
      build_args:
        - NODE_ENV=production
```

### 配置自动部署到K8s

```yaml
- name: deploy-k8s
  image: bitnami/kubectl
  environment:
    KUBE_CONFIG:
      from_secret: kube_config
  commands:
    - echo "$KUBE_CONFIG" > kubeconfig
    - kubectl --kubeconfig=kubeconfig set image deployment/frontend frontend=10.5.57.53:30002/zxgj/sm-front:${DRONE_COMMIT_SHA:0:8}
    - kubectl --kubeconfig=kubeconfig rollout status deployment/frontend
```

---

## 🆘 获取帮助

### Drone官方文档
- 官网: https://docs.drone.io
- GitLab集成: https://docs.drone.io/server/provider/gitlab/

### 常用命令速查

```bash
# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f [drone-server|drone-runner]

# 重启服务
docker-compose restart

# 停止服务
docker-compose down

# 启动服务
docker-compose up -d

# 进入容器
docker exec -it drone-server sh
```

---

## 📝 附录

### 完整的环境变量说明

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| DRONE_GITLAB_SERVER | GitLab服务器地址 | http://10.5.57.53:30750 |
| DRONE_GITLAB_CLIENT_ID | GitLab OAuth Client ID | abc123 |
| DRONE_GITLAB_CLIENT_SECRET | GitLab OAuth Secret | xyz789 |
| DRONE_SERVER_HOST | Drone访问地址 | 10.5.57.168:443 |
| DRONE_RPC_SECRET | Server/Runner通信密钥 | 随机字符串 |
| DRONE_USER_CREATE | 管理员用户 | username:lihui,admin:true |

### 端口占用说明

| 端口 | 用途 | 访问方式 |
|------|------|----------|
| 443 | Drone Web界面 | http://10.5.57.168:443 |
| 9000 | Drone gRPC通信 | 内部通信，无需外部访问 |

---

## ✨ 总结

完成以上步骤后，你将拥有：

✅ 完全自动化的Docker镜像构建流程
✅ 手动触发构建的能力（Web界面 + 命令行）
✅ 镜像自动推送到私有仓库
✅ 完整的构建日志和历史记录
✅ 轻量级的CI/CD解决方案（<100MB内存）

**下一步可以做什么？**
- 配置自动部署到K8s
- 添加钉钉/企业微信通知
- 配置多环境构建（dev/test/prod）
- 添加代码质量检查
- 配置自动化测试

---

📅 文档版本: v1.0
📝 最后更新: 2025-10-10
👤 维护者: Claude Code
