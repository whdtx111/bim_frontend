# Drone CI 自动化构建配置包

> 🎯 **用途**: 为smartlinks-frontend项目提供完整的Drone CI自动化构建解决方案
> 📍 **目标环境**: Linux虚拟机 10.5.57.168
> ⏱️ **部署时间**: 35-40分钟

---

## 📦 包含内容

### 1. 完整部署文档
**[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - 详细的部署步骤指南
- ✅ 从零开始的完整部署流程
- ✅ 所有配置文件的完整内容（复制粘贴即可）
- ✅ 故障排查和问题解决
- ✅ 日常使用和维护指南

### 2. Drone服务端配置
**server/** 目录包含:
- `docker-compose.yml` - Drone Server + Runner部署配置
- `.env.example` - 环境变量配置模板

### 3. 项目CI配置
**project/** 目录包含:
- `.drone.yml` - CI流水线配置（需要复制到项目根目录）
- `.dockerignore` - Docker构建优化（需要复制到packages/frontend-2/）

### 4. 辅助脚本
**scripts/** 目录包含:
- `trigger-build.sh` - 本地一键触发构建脚本

---

## 🚀 快速开始

### 方式1: 在虚拟机上使用Claude Code部署（推荐）

1. **SSH登录虚拟机**
   ```bash
   ssh user@10.5.57.168
   ```

2. **拉取项目代码**
   ```bash
   git clone http://lihui:UyeQrKKyaL5PHiW@10.5.57.53:30750/smartlinks/smartlinks-frontend.git
   cd smartlinks-frontend
   ```

3. **启动Claude Code并执行部署文档**
   ```bash
   # 在虚拟机上启动Claude Code
   claude-code

   # 告诉Claude:
   # "请按照 docs/drone-ci/DEPLOYMENT_GUIDE.md 的步骤部署Drone CI"
   ```

### 方式2: 手动部署

直接按照 **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** 的步骤操作即可。

---

## 📋 部署步骤概览

```
1. 准备工作 (5分钟)
   ├── SSH登录虚拟机
   ├── 创建工作目录
   └── 生成RPC密钥

2. 配置GitLab OAuth (10分钟)
   ├── 创建GitLab OAuth应用
   └── 配置Drone环境变量

3. 部署Drone服务 (5分钟)
   ├── 创建docker-compose.yml
   ├── 启动Drone服务
   └── 验证服务状态

4. 配置Drone (5分钟)
   ├── 访问Web界面授权
   ├── 激活仓库
   └── 配置Secrets

5. 项目配置 (10分钟)
   ├── 复制.drone.yml到项目根目录
   ├── 复制.dockerignore到packages/frontend-2/
   └── 提交到GitLab

6. 首次构建 (5分钟)
   ├── Web界面触发构建
   └── 验证镜像推送成功
```

---

## ✨ 功能特性

### 自动化构建
- ✅ 多阶段Docker构建
- ✅ 使用newlife环境配置
- ✅ 自动推送到私有仓库 (10.5.57.53:30002)
- ✅ 自动生成镜像标签 (commit-sha + latest)

### 触发方式
- ✅ Web界面手动触发
- ✅ Git Push自动触发
- ✅ 命令行手动触发

### 镜像管理
- ✅ 镜像版本控制 (基于Git commit)
- ✅ 自动推送到私有仓库
- ✅ 支持多分支构建

---

## 📂 文件说明

### 需要复制到项目的文件

| 源文件 | 目标位置 | 说明 |
|--------|---------|------|
| `project/.drone.yml` | `项目根目录/.drone.yml` | CI流水线配置 |
| `project/.dockerignore` | `packages/frontend-2/.dockerignore` | Docker构建优化 |

### 需要在虚拟机上创建的文件

| 文件 | 位置 | 说明 |
|------|------|------|
| `server/docker-compose.yml` | `/opt/drone/docker-compose.yml` | Drone服务配置 |
| `server/.env` | `/opt/drone/.env` | 环境变量 |

---

## 🔧 核心配置说明

### 构建环境
- **Node版本**: 18.17.0
- **构建环境**: newlife
- **构建命令**: `yarn build:newlife`
- **基础镜像**: node:18.17.0-bullseye-slim

### 镜像仓库
- **地址**: 10.5.57.53:30002
- **仓库**: zxgj/sm-front
- **认证**: lihui / UyeQrKKyaL5PHiW

### Drone访问
- **Web界面**: http://10.5.57.168:443
- **管理员**: lihui

---

## 📖 使用示例

### 触发构建（Web界面）
```
1. 访问 http://10.5.57.168:443
2. 点击 smartlinks-frontend 仓库
3. 点击 "NEW BUILD" 按钮
4. 选择分支 main_api2.0
5. 点击 "CREATE"
6. 查看构建日志
```

### 触发构建（命令行）
```bash
# 设置Token
export DRONE_TOKEN=你的token

# 触发构建
./docs/drone-ci/scripts/trigger-build.sh main_api2.0
```

### 查看构建结果
```bash
# 在虚拟机上
docker images | grep sm-front

# 输出示例:
# 10.5.57.53:30002/zxgj/sm-front  a1b2c3d4  ...
# 10.5.57.53:30002/zxgj/sm-front  latest    ...
```

---

## ❓ 常见问题

### Q1: Drone无法访问？
**A**: 检查防火墙和端口占用，详见 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) 故障排查章节

### Q2: 构建失败提示unauthorized？
**A**: 检查Drone Secrets配置，确保docker_username和docker_password正确

### Q3: 构建时间过长？
**A**: 检查网络连接和npm镜像源，考虑优化Dockerfile

### Q4: 如何回滚到旧版本？
**A**: 使用之前的commit-sha标签重新部署
```bash
docker pull 10.5.57.53:30002/zxgj/sm-front:旧的commit-sha
```

---

## 🆘 获取帮助

- 📖 **完整文档**: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- 🌐 **Drone官方**: https://docs.drone.io
- 💬 **GitLab集成**: https://docs.drone.io/server/provider/gitlab/

---

## 📝 部署检查清单

部署完成后，确认以下项目：

- [ ] Drone Server运行正常 (`docker ps | grep drone-server`)
- [ ] Drone Runner运行正常 (`docker ps | grep drone-runner`)
- [ ] Web界面可访问 (http://10.5.57.168:443)
- [ ] GitLab OAuth配置成功（可以登录）
- [ ] smartlinks-frontend仓库已激活
- [ ] Secrets已配置（docker_username, docker_password）
- [ ] .drone.yml已提交到项目
- [ ] .dockerignore已复制到packages/frontend-2/
- [ ] 首次构建成功
- [ ] 镜像已推送到私有仓库

---

## 🎯 下一步

部署完成后，你可以：

1. **配置自动部署到K8s**
   - 在.drone.yml中添加kubectl部署步骤

2. **添加通知**
   - 配置钉钉/企业微信通知

3. **多环境支持**
   - 配置dev/test/prod多环境构建

4. **优化构建速度**
   - 使用Docker层缓存
   - 配置本地缓存registry

---

📅 **文档版本**: v1.0
📝 **最后更新**: 2025-10-10
👤 **维护者**: Claude Code
🔗 **项目地址**: http://10.5.57.53:30750/smartlinks/smartlinks-frontend
