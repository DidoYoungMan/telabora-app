server {
    listen      %ip%:%proxy_ssl_port% ssl;
    server_name %domain_idn% www.%domain_idn%;
    error_log   /var/log/nginx/domains/%domain%.error.log error;
    access_log  /var/log/nginx/domains/%domain%.access.log combined;

    ssl_certificate     %ssl_pem%;
    ssl_certificate_key %ssl_key%;
    ssl_stapling        on;
    ssl_stapling_verify on;

    location / {
        proxy_pass http://127.0.0.1:5100;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}