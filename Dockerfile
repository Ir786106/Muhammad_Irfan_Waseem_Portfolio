FROM nginx:stable-alpine
LABEL org.opencontainers.image.source="https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio"
LABEL org.opencontainers.image.version="5.0.0"
COPY dist/ /usr/share/nginx/html/Muhammad_Irfan_Waseem_Portfolio/
