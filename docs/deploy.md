# Развёртывание на сервере my-learning.ru (Windows + IIS)

- Домен: bestsistems.ru и www.bestsistems.ru, A-запись на 89.179.241.238 (DNS в reg.ru).
- Сервер: Windows, IIS, внутренний адрес 192.168.0.124, роутер 192.168.0.1.
- На роутере должны быть проброшены порты 80 и 443 (TCP) на 192.168.0.124.
- Сайт в IIS: `bestsistems`, папка `C:\migrant-site\www`.

## Обновление сайта

1. `npm run build`, упаковать `dist/` в zip и перенести на сервер.
2. На сервере в PowerShell от администратора:

```
Expand-Archive .\migrant-site.zip C:\deploy -Force
robocopy C:\deploy\migrant-site\www C:\migrant-site\www /MIR
```

(в архиве папка сайта лежит как `migrant-site\www`).
