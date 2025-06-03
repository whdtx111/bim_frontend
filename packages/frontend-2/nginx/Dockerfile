FROM nginx:1.24-alpine

# 安装基础工具
RUN apk add --no-cache curl vim

# 创建必要的目录
RUN mkdir -p /etc/nginx/conf.d

# 复制 Nginx 配置文件
COPY nginx.conf /etc/nginx/nginx.conf
COPY proxy_params /etc/nginx/proxy_params
COPY docker.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"] 