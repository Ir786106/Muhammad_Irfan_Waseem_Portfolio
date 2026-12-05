FROM nginx:stable-alpine
LABEL org.opencontainers.image.source="https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio"
ARG PORTFOLIO_VERSION
LABEL org.opencontainers.image.version="$PORTFOLIO_VERSION"
COPY dist/ /usr/share/nginx/html/Muhammad_Irfan_Waseem_Portfolio/
