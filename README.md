docker volume create practica_v
docker run -dit --name mysql -v practica_v:/var/lib/myqsl -p 3307:3306 -e MYSQL_ROOT_PASSWORD=Espe2026. mysql
