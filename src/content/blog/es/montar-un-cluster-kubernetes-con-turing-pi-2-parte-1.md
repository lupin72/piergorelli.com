---
title: Cómo montar un clúster de Kubernetes de escritorio con Turing Pi 2. Parte 1
pubDate: 2025-04-15
description: Cómo monté un clúster de Kubernetes compacto y de bajo consumo con Turing Pi 2 y Raspberry Pi CM4, desde la caja hasta la consola serie.
author: Pier Gorelli
cover: ../images/turing-pi2.jpg
alt: Placa Turing Pi 2 en formato Mini ITX
tags:
- devops
- diy
translationKey: how-to-buld-a-desktop-kubernetescluster-with-turing-pi2-part-1
---
## Introducción

Hace tres años me topé en **Kickstarter** con la campaña de **Turing Pi 2**, una placa para miniclústeres compacta y sorprendentemente versátil. Prometía convertir una esquina del escritorio en un diminuto centro de datos casero con espacio para cuatro módulos Raspberry Pi CM4, Nvidia Jetson o Turing RK1.

Mi idea inicial, que ha resistido bien el paso del tiempo, era montar un clúster de Kubernetes para experimentar, aprender y, de paso, divertirme un poco.

Aunque aún no tenía un plan claro, apoyé la campaña. Fue todo un éxito. Entre la demanda y algunos contratiempos de producción, pasaron varios meses hasta que llegó el paquete. Una placa desnuda en una bolsa antiestática dentro de una caja a prueba de golpes. Lo imprescindible, como suele ocurrir con los proyectos de hardware independientes.

Me puse a buscar los componentes y llegó el primer jarro de agua fría. Con la escasez mundial de chips era casi imposible conseguir una Raspberry Pi.

Los módulos CM4 parecían haber desaparecido del mercado. Cuando aparecía alguno, costaba el doble o el triple del precio recomendado.

Aparqué el proyecto a la espera de que se normalizara el suministro. Y pasó lo que suele pasar. Todo aquel entusiasmo acabó convertido en una bolsa antiestática que acumulaba polvo en la estantería.

El mes pasado, mientras ordenaba, la cogí y pensé «ahora o nunca». Tras un par de semanas planificando las compras y unas cuantas más esperando los envíos, tengo a la pequeña bestia en el escritorio. Escribo mi experiencia con el montaje por si le sirve a algún otro entusiasta de la tecnología.

---

## Qué utilicé

- 2x CM4 8GB RAM, 32GB eMMC  
- 2x CM4 4GB RAM, 32GB eMMC  
- 1x caja Mini ITX ([Turing Mini ITX](https://turingpi.com/product/turing-mini-itx-case/))  
- 4x adaptadores CM4 ([Turing Pi Adapter](https://turingpi.com/product/cm4-adapter/))  
- 4x disipadores de aluminio Geekworm ([Amazon](https://www.amazon.com/Geekworm-Thickness-C235-Compatible-Motherboard/dp/B08QMTVCJW/))
- 1x fuente de alimentación Flex ATX (FSP Flexguru - [Amazon](https://www.amazon.com/FSP-Modular-gesti%C3%B3n-Cables-eficiencia/dp/B08WQ491BY?th=1))  
- 1x SSD (Crucial 1TB - [Amazon](https://www.amazon.com/Crucial-BX500-NAND-2-5-Inch-Internal/dp/B07YD579WM/?th=1))  
- 1x cable SATA de 60cm ([Amazon](https://www.amazon.com/CableCreation-2-Pack-8-inch-Female-Locking/dp/B01IBA41UK/?th=1))  
- 1x Noctua 120mm ([Amazon](https://www.amazon.com/Noctua-NF-A12x25-PWM-Premium-Quality-Quiet/dp/B07C5VG64V/))

---

## Montaje

### Fuente de alimentación

Empecé colocando la fuente en el hueco de la caja. Te recomiendo un destornillador magnético, sobre todo para fijar el soporte de la parte inferior, donde apenas hay espacio.

La Flex ATX encaja perfectamente y la orientación coincide con la del cableado de fábrica, lo que facilita las conexiones.

![Fuente FSP Flexguru de 300 W en la parte superior de la caja, sobre la bandeja vacía de la placa](../images/power-supply.jpg)
*Flexguru Flex ATX*

### Placa Turing Pi 2

Los huecos de los puertos USB y HDMI indican la orientación de la placa. Una vez atornillada, conecté el cable USB del panel frontal.

Después enchufé el conector ATX de 24 pines. El cable de la Flexguru es de 20+4 pines. Basta con alinear ambas partes e insertarlas con cuidado.

El último paso, y el más delicado, fue conectar el **botón de encendido y el LED**. Localiza los diez **pines de entrada y salida del panel frontal**, distribuidos en dos filas.

![Conector frontal de la Turing Pi 2 con dos filas de cinco pines. P-LED, RESET y sus GND a la izquierda. S-LED, POWER y sus GND a la derecha](../images/front-io.png)
*Pines del panel frontal*

- Fila exterior (la más cercana al borde de la placa)
  - Pin 1, P-LED (rojo)
  - Pin 2, GND (blanco)
- Fila interior
  - Pines 3 y 4, botón de encendido (negro y verde)

Por último instalé la pila. Mi placa traía un adaptador marrón para una CR1220.

⚠️ **No quites el adaptador para usar una pila más grande como la CR2032. Si lo haces, la placa no arrancará.**

---

### SSD

En la caja caben hasta tres SSD de 2,5 pulgadas. Para empezar usé uno, conectado a uno de los dos puertos SATA de la Turing Pi 2.

Tras fijarlo al soporte, utilicé un conector SATA de 90° y pasé los cables **por debajo de la placa** para facilitar la circulación del aire. La caja tiene aberturas muy prácticas para ordenar el cableado.

---

### Módulos CM4

Antes de insertar los módulos, monté un **disipador pasivo** en cada uno.

1. Coloqué cinta térmica en la CPU y la RAM.
2. Situé los disipadores de aluminio.
3. Los fijé con tornillos.

⚠️ **Importante.** Los separadores van encima del CM4. Si los colocas debajo, como sugieren algunas guías, el módulo no encajará en el adaptador.

![Disipador de aluminio](../images/heatsink.jpg)
*Geekworm montado sobre un CM4*

Para insertar cada CM4, orienta el lado de la CPU hacia la etiqueta «Turing» del adaptador y presiona suavemente hasta que oigas encajar las pestañas.

---

### Refrigeración

Instalé un ventilador de 120 mm en el lateral de la caja, frente a los módulos CM4.

![Ventilador lateral](../images/fan.jpg)
*Noctua de 120 mm*

La caja ya trae cuatro orificios y los tornillos. Usé un **ventilador Noctua** con conector de cuatro pines, dos para la alimentación (V+ y GND) y los otros para el control de velocidad.

La placa solo tiene dos pines para el ventilador. Conecté únicamente los de alimentación. Funciona a la velocidad predeterminada, suficiente para refrigerar los disipadores pasivos.

💡 Orienta el ventilador para **extraer el aire** de la caja.

---

## Primer arranque

Conecté un Archer C6 en modo puente a mi wifi y tendí un cable Ethernet desde él hasta la Turing Pi 2.

Para acceder a la **interfaz web del BMC** puedes usar el nombre `turingpi.local` o la IP que haya asignado el router.

⚠️ En macOS, las limitaciones de mDNS o Bonjour pueden impedir que se resuelva `turingpi.local`. En ese caso añade la IP al archivo `/etc/hosts` de esta forma.

```text
# replace the IP with yours
192.168.1.123 turingpi.local
```

---

## Actualización del firmware

Al entrar en el BMC vi que tenía una versión antigua del firmware, con funciones limitadas y **sin acceso SSH como root**.

![Interfaz del firmware antiguo](../images/old-firmware.png)
*Firmware antiguo (1.x)*

Así pasé de la versión 1.x a la 2.x.

- Descargué la imagen de [Turing Pi](https://firmware.turingpi.com/turing-pi2/).
- La grabé en una microSD de 32 GB con [balenaEtcher](https://etcher.tortulandia.com/).
- Apagué la Turing Pi 2, inserté la microSD y volví a encenderla.
- Esperé a que parpadearan los cuatro LED de Ethernet.
  ![LED de Ethernet parpadeando](../images/ethernet-blink.jpg)
- Pulsé el botón de encendido **tres veces seguidas** para confirmar la actualización.
- Cuando los LED parpadearon **dos veces**, la actualización había terminado.
- Retiré la microSD y reinicié la placa.

---

## Instalación del sistema en los nodos

En los cuatro CM4 instalé **DietPi**, una variante ligera de Debian que consume poca CPU y RAM.

- Descargué la imagen para Raspberry Pi 2/3/4/Zero 2 de [dietpi.com](https://dietpi.com).
- Desde la interfaz web del BMC grabé la imagen en cada CM4 con **Flash node**.
  ![Opción Flash node del BMC](../images/turing-flash.png)

---

## Activación de UART

Para acceder a los CM4 por consola serie a través del puerto USB del BMC hay que activar UART.

### Pasos

```bash
ssh root@<bmc-ip>
# tpi adavanced msd --node x  
# (x = 1 to 4)
tpi advanced msd --node 1 

mkdir /mnt/boot
mount /dev/sda1 /mnt/boot

vi /mnt/boot/config.txt
# Add this under [all]
enable_uart=1

umount /mnt/boot
tpi power off -n 1
tpi power on -n 1
```

---

## Acceso serie con `picocom`

El BMC trae `picocom` preinstalado para conectarse directamente a los nodos.

Primero identifica el dispositivo correspondiente en `/dev`. En las versiones anteriores a la 2.5 la numeración de los nodos no es correlativa.

- Nodo 1 → `/dev/ttyS2`
- Nodo 2 → `/dev/ttyS1`
- Nodo 3 → `/dev/ttyS4`
- Nodo 4 → `/dev/ttyS5`

Para conectar con el nodo 1, ejecuta lo siguiente.

```bash
picocom /dev/ttyS2 -b 115200
```

💡 **¿Por qué 115200?** Es la velocidad predeterminada de las interfaces serie de Raspberry Pi. Sin este parámetro puedes ver caracteres ilegibles o una pantalla vacía.

En otra terminal, ejecuta lo siguiente.

```bash
tpi power off -n 1
tpi power on -n 1
```

Si todo está bien configurado, verás el registro de arranque en `picocom`.

Credenciales predeterminadas de DietPi

```text
Username: root
Password: dietpi
```

---

## Próximos pasos

Ya deberías tener el clúster montado, con cuatro nodos accesibles por SSH, la interfaz web del BMC, acceso root por SSH al BMC y una consola serie operativa para depurar problemas.

En el siguiente artículo nos meteremos de lleno en Kubernetes. Instalaremos K3s, configuraremos el clúster y desplegaremos los primeros contenedores.

**Ahora empieza lo divertido.** 🚀
