---
title: Cómo montar un clúster de Kubernetes de escritorio con Turing Pi 2. Parte 2
pubDate: 2025-04-21
description: Configura un clúster de Kubernetes con Turing Pi 2 y Raspberry Pi CM4. Instalación de K3s, Helm, MetalLB, ArgoCD, Prometheus, Grafana y NFS paso a paso.
author: Pier Gorelli
cover: ../images/grafana.jpg
alt: Panel de Grafana con las métricas del clúster
tags:
- devops
- diy
- kubernetes
translationKey: how-to-buld-a-desktop-kubernetescluster-with-turing-pi2-part-2
---
## Introducción

En la [primera parte](/es/blog/montar-un-cluster-kubernetes-con-turing-pi-2-parte-1/) montamos el hardware del clúster de Kubernetes con una placa Turing Pi 2 y cuatro Raspberry Pi Compute Module 4. Instalamos DietPi en cada nodo y conectamos un SSD al puerto SATA del nodo 3.

Si has seguido todos los pasos, ya tienes el BMC configurado y activo, los cuatro nodos accesibles por SSH y un clúster físico listo para instalar el software.

En esta segunda parte vamos a configurar Kubernetes. Empezaremos por K3s y añadiremos las herramientas de gestión, monitorización y despliegue de aplicaciones.

## Objetivos

Queremos un clúster funcional y modular que nos permita gestionar aplicaciones. Para ello vamos a instalar y configurar los siguientes componentes.

* K3s como distribución ligera de Kubernetes.
* Helm para gestionar paquetes.
* MetalLB para equilibrar la carga y asignar direcciones IP a los servicios.
* ArgoCD para desplegar aplicaciones mediante GitOps.
* Prometheus para monitorizar el clúster.
* Grafana para visualizar las métricas en paneles.

Al terminar tendrás un entorno casi listo para aplicaciones de producción 😄 y podrás experimentar con el ecosistema de Kubernetes.

## Requisitos previos

Antes de instalar Kubernetes hay que preparar el sistema de cada nodo.

### Activar cgroups

Kubernetes y, por tanto, K3s necesitan que el kernel tenga activados los grupos de control.

1. Conéctate por SSH a cada nodo.
2. Edita `/boot/cmdline.txt` y añade lo siguiente al final de la línea. Todo debe quedar en una sola línea.

   ```console
   cgroup_enable=cpuset cgroup_enable=memory cgroup_memory=1
   ```

3. Reinicia cada nodo para aplicar el cambio. Si usas el BMC con la herramienta `tpi`, puedes hacerlo así.

   ```console
   tpi power off -n 1
   tpi power on -n 1
   ```

   Repite la operación para los demás nodos (`-n 2`, `-n 3`, etc.).

### Asignar nombres de equipo

Cada nodo necesita un nombre único. Yo elegí `cube01`, `cube02`, `cube03` y `cube04`. Puedes cambiarlos con este comando.

```console
dietpi-config > Security Options > Hostname
```

### Actualizar el sistema operativo

Ejecuta estos comandos en cada nodo.

```console
apt update
apt upgrade
```

### Configurar `/etc/hosts`

Añade las IP estáticas y los nombres asignados a `/etc/hosts` en cada nodo. Así podrás usar los nombres en lugar de las direcciones. Este es mi ejemplo.

```
192.168.1.178 cube01
192.168.1.180 cube02
192.168.1.177 cube03
192.168.1.187 cube04
```

### Instalar un cortafuegos básico

Instala iptables en cada nodo.

```console
apt -y install iptables
```

## Instalación de Kubernetes con K3s

K3s es una distribución ligera diseñada para entornos con recursos limitados como Raspberry Pi. Conserva las funciones principales de Kubernetes.

### Instalar el plano de control

En `cube01`, o en el nodo que hayas elegido como principal, ejecuta lo siguiente.

```console
curl -sfL https://get.k3s.io | sh -s - \
  --write-kubeconfig-mode 644 \
  --disable servicelb \
  --token myrandompassword \
  --node-ip 192.168.1.178 \
  --disable-cloud-controller \
  --disable local-storage
```

**Importante.** Sustituye `myrandompassword` por un token seguro y guárdalo. Lo necesitarás para incorporar los demás nodos.

Estas son las opciones que he utilizado.

* `--write-kubeconfig-mode 644` permite que otros usuarios del sistema lean kubeconfig.
* `--disable servicelb` desactiva el equilibrador integrado porque usaremos MetalLB.
* `--token` define el token que permite incorporar nodos al clúster.
* `--node-ip` indica la IP local del nodo. Adáptala a tu red.
* `--disable-cloud-controller` desactiva el controlador de nube, innecesario en esta instalación física.
* `--disable local-storage` desactiva el almacenamiento local de K3s porque usaremos NFS.

### Comprobar la instalación

Consulta el estado del nodo principal.

```console
kubectl get nodes
```

La salida debería ser similar a esta.

```
NAME     STATUS   ROLES                       AGE     VERSION
cube01   Ready    control-plane,master        6m22s   v1.25.6+k3s1
```

### Instalar los nodos de trabajo

Para añadir `cube02`, `cube03` y `cube04` al plano de control, ejecuta este comando en cada uno.

```console
curl -sfL https://get.k3s.io | K3S_URL=https://192.168.1.178:6443 K3S_TOKEN=myrandompassword sh -
```

Sustituye `192.168.1.178` por la IP del nodo principal y `myrandompassword` por el token anterior.

Al cabo de unos segundos deberías ver los nuevos nodos. Compruébalo desde el nodo principal.

```console
kubectl get nodes
```

Ejemplo de salida

```
NAME     STATUS   ROLES                       AGE     VERSION
cube01   Ready    control-plane,master        10m     v1.25.6+k3s1
cube02   Ready    <none>                      2m      v1.25.6+k3s1
cube03   Ready    <none>                      2m      v1.25.6+k3s1
cube04   Ready    <none>                      1m      v1.25.6+k3s1
```

### Etiquetar los nodos

Este paso es opcional, aunque lo recomiendo. Las etiquetas permiten asignar funciones personalizadas y distribuir mejor la carga.

```console
kubectl label nodes cube01 kubernetes.io/role=worker
kubectl label nodes cube02 kubernetes.io/role=worker
kubectl label nodes cube03 kubernetes.io/role=worker
kubectl label nodes cube04 kubernetes.io/role=worker
```

Comprueba las etiquetas.

```console
kubectl get nodes --show-labels
```

## Instalación de Helm

Helm es el gestor de paquetes de referencia para Kubernetes. Permite instalar, actualizar y gestionar aplicaciones complejas con comandos sencillos y paquetes de configuración llamados *charts*.

### Instalación manual en cube01

1. Instala Git, necesario para algunos charts.

   ```console
   apt -y install git
   ```

2. Configura el archivo kubeconfig.

   ```console
   export KUBECONFIG=~/.kube/config  
   mkdir -p ~/.kube  
   sudo k3s kubectl config view --raw > "$KUBECONFIG"  
   chmod 600 "$KUBECONFIG"  
   echo "KUBECONFIG=$KUBECONFIG" >> /etc/environment
   ```

3. Descarga e instala Helm.

   ```console
   cd ~
   mkdir helm
   cd helm
   curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
   chmod 700 get_helm.sh
   ./get_helm.sh
   ```

4. Comprueba la instalación.

   ```console
   helm version
   ```

---

## Red con MetalLB

MetalLB es un equilibrador de carga para instalaciones en servidores físicos. Permite exponer servicios de Kubernetes con direcciones IP de tu red local y acceder a ellos desde fuera del clúster sin depender de un proveedor de nube.

### Instalar MetalLB

En el nodo principal (`cube01`), sigue estos pasos.

1. Añade el repositorio de Helm de MetalLB.

   ```console
   helm repo add metallb https://metallb.github.io/metallb
   helm repo update
   ```

2. Comprueba que el chart esté disponible.

   ```console
   helm search repo metallb
   ```

3. Instala MetalLB.

   ```console
   helm upgrade --install metallb metallb/metallb --create-namespace \
     --namespace metallb-system --wait
   ```

### Configurar el intervalo de direcciones IP

Reserva un intervalo de IP para MetalLB. Adáptalo a tu red y comprueba que ningún otro dispositivo utilice esas direcciones.

```yaml
cat << 'EOF' | kubectl apply -f -
apiVersion: metallb.io/v1beta1
kind: IPAddressPool
metadata:
  name: default-pool
  namespace: metallb-system
spec:
  addresses:
  - 192.168.1.240-192.168.1.250
---
apiVersion: metallb.io/v1beta1
kind: L2Advertisement
metadata:
  name: default
  namespace: metallb-system
spec:
  ipAddressPools:
  - default-pool
EOF
```

### Verificar la configuración

Deberías ver algo parecido a esto.

```
ipaddresspool.metallb.io/default-pool created
l2advertisement.metallb.io/default created
```

---

## Almacenamiento con NFS

Para el almacenamiento persistente utilizo un servidor NFS con el SSD conectado al puerto SATA del nodo 3 (`cube03`). Así centralizo los volúmenes compartidos que utilizarán los pods de Kubernetes.

### Identificar el disco

Conéctate por SSH a `cube03` y ejecuta lo siguiente.

```console
fdisk -l
```

Ejemplo de salida

```
Disk /dev/sda: 931.51 GiB, 1000204886016 bytes, 1953525168 sectors
Disk model: CT1000BX500SSD1
```

### Formatear y montar el disco

Comprueba que has identificado correctamente el disco antes de formatearlo en ext4. El formateo elimina los datos que contenga.

```console
mkfs.ext4 /dev/sda
```

Crea el punto de montaje y configura el montaje automático.

```console
mkdir /data
echo "/dev/sda /data ext4 defaults 0 0" | tee -a /etc/fstab
mount -a
```

Verifica el montaje.

```console
df -h /data
```

### Instalar y configurar el servidor NFS

Instala el paquete del servidor.

```console
apt install -y nfs-server
```

Exporta el directorio `/data`.

```console
echo "/data *(rw,no_subtree_check,no_root_squash)" | tee -a /etc/exports
```

Habilita e inicia el servicio NFS.

```console
systemctl enable --now nfs-server
```

Recarga la configuración y vuelve a exportar el directorio.

```console
exportfs -ar
```

Comprueba el resultado.

```console
showmount -e localhost
```

### Instalar el cliente NFS en los demás nodos

En `cube01`, `cube02` y `cube04`, ejecuta lo siguiente.

```console
apt install -y nfs-common
```

El clúster ya puede usar `/data` como almacenamiento compartido mediante NFS.

## Instalación de la StorageClass de NFS

En Kubernetes, una StorageClass define el tipo de almacenamiento que se puede aprovisionar dinámicamente para los pods. Permite crear volúmenes persistentes de forma automática cuando una aplicación solicita espacio.

### Conceptos clave

* **Persistent Volume (PV)**. Porción del almacenamiento del clúster aprovisionada de forma estática o dinámica.
* **Persistent Volume Claim (PVC)**. Solicitud de una aplicación que especifica el tipo y la cantidad de almacenamiento.
* **StorageClass**. Define cómo se crea un PV a partir de una solicitud PVC.

Así se relacionan los tres conceptos.

```
PVC ➜ requests storage ➜ StorageClass ➜ defines how it's created ➜ PV ➜ is assigned
```

### El controlador nfs-subdir-external-provisioner

Instalaremos `nfs-subdir-external-provisioner`, que gestiona automáticamente los subdirectorios de una exportación NFS para cada solicitud PVC.

### Instalación con Helm

En el nodo principal (`cube01`), ejecuta lo siguiente.

```console
helm repo add nfs-subdir-external-provisioner https://kubernetes-sigs.github.io/nfs-subdir-external-provisioner/
helm repo update

helm install nfs-subdir-external-provisioner nfs-subdir-external-provisioner/nfs-subdir-external-provisioner \
  --set nfs.server=192.168.1.177 \
  --set nfs.path=/data \
  --create-namespace \
  --namespace nfs-system
```

### Comprobar la StorageClass

Tras la instalación, realiza esta comprobación.

```console
kubectl get storageclass
```

Ejemplo de salida

```
NAME           PROVISIONER                                  RECLAIMPOLICY   VOLUMEBINDINGMODE   ALLOWVOLUMEEXPANSION   AGE
nfs-client     cluster.local/nfs-subdir-external-provisioner   Delete          Immediate           true                  10m
```

---

## Instalación de ArgoCD

ArgoCD es una herramienta de DevOps para Kubernetes que permite trabajar con GitOps. Defines las aplicaciones como código en un repositorio Git y ArgoCD las sincroniza y despliega en el clúster.

![Interfaz de ArgoCD](../images/argocd.jpg)

### Instalación

Ejecuta estos comandos en `cube01`.

```console
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

Espera hasta que todos los pods estén en estado Running.

```console
kubectl get pods -n argocd
```

Salida esperada

```
NAME                                             READY   STATUS    RESTARTS   AGE
argocd-application-controller-0                  1/1     Running   0          3d
argocd-applicationset-controller-xxx             1/1     Running   0          3d
argocd-dex-server-xxx                            1/1     Running   0          3d
argocd-notifications-controller-xxx              1/1     Running   0          3d
argocd-redis-xxx                                 1/1     Running   0          3d
argocd-repo-server-xxx                           1/1     Running   0          3d
argocd-server-xxx                                1/1     Running   0          3d
```

### Recuperar la contraseña de acceso

```console
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
```

### Acceder a la interfaz mediante MetalLB

Expón la interfaz web de ArgoCD mediante un servicio LoadBalancer.

```console
kubectl patch service argocd-server -n argocd --patch '{ "spec": { "type": "LoadBalancer", "loadBalancerIP": "192.168.1.242" } }'
```

Comprueba el resultado.

```console
kubectl get svc -n argocd
```

---

## Instalación de Prometheus y Grafana

Prometheus es un sistema de monitorización y alertas desarrollado por SoundCloud que ahora forma parte de la CNCF. Recopila métricas de entornos nativos de la nube como Kubernetes.

Grafana permite visualizar esas métricas en paneles interactivos y personalizables.

### Instalación

En `cube01`, ejecuta lo siguiente.

```console
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace \
  --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.storageClassName=nfs-client \
  --set prometheus.prometheusSpec.storageSpec.volumeClaimTemplate.spec.resources.requests.storage=2Gi \
  --set grafana.persistence.enabled=true \
  --set grafana.persistence.storageClassName=nfs-client \
  --set grafana.persistence.size=2Gi
```

### Verificar la instalación

```console
kubectl get pods -n monitoring
```

### Recuperar la contraseña de administrador de Grafana

```console
kubectl get secret --namespace monitoring prometheus-grafana -o jsonpath="{.data.admin-password}" | base64 -d; echo
```

### Acceder a Grafana mediante MetalLB

Expón Grafana a través de una IP de LoadBalancer.

```console
kubectl patch svc prometheus-grafana -n monitoring \
  --patch '{ "spec": { "type": "LoadBalancer", "loadBalancerIP": "192.168.1.243" } }'
```

Comprueba el resultado.

```console
kubectl get svc -n monitoring
```

---

## Creación de paneles de monitorización

1. Abre la interfaz web de Grafana.
2. Introduce las credenciales de administrador y cambia la contraseña si se solicita.

### Añadir Prometheus como fuente de datos

En **Connections → Data sources**, añade una fuente con estos valores.

* Tipo · Prometheus
* URL · `http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090`

Pulsa **Save & Test**.

### Importar paneles preconfigurados

**Monitorización de nodos**

En **Dashboard → New → Import** introduce el identificador `1860`.

**Monitorización del clúster K3s**

Repite la importación con el identificador `15282`.

Ahora puedes consultar la CPU, la RAM, el almacenamiento, el tráfico y el estado del clúster directamente desde Grafana.

![Panel de monitorización de Grafana](../images/grafana.jpg)

---

## Conclusión

Ya tienes un clúster operativo con Turing Pi 2 y Raspberry Pi CM4. K3s aporta una distribución ligera y fiable de Kubernetes y Helm simplifica la instalación y gestión de los servicios. MetalLB los expone en tu red física y NFS proporciona almacenamiento persistente compartido.

ArgoCD se ocupa de los despliegues con GitOps y Prometheus y Grafana permiten monitorizar y visualizar las métricas. Con esta base puedes experimentar con Kubernetes, automatizar la entrega de aplicaciones, vigilar el estado del sistema y ampliar sus funciones.

---

### Referencias

- [TuringPi](https://docs.turingpi.com/docs/turing-pi2-kubernetes-installation)
- [K3s](https://k3s.io/)
- [Helm](https://helm.sh/)
- [MetalLB](https://metallb.universe.tf/)
- [ArgoCD](https://argo-cd.readthedocs.io/)
- [Prometheus](https://prometheus.io/)
- [Grafana](https://grafana.com/)
- [nfs-subdir-external-provisioner](https://github.com/kubernetes-sigs/nfs-subdir-external-provisioner)
