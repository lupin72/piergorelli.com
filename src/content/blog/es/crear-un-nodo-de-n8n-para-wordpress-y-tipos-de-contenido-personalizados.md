---
title: Cómo crear un nodo de n8n para gestionar tipos de contenido personalizados en WordPress
pubDate: 2025-06-09
description: Cómo desarrollar un nodo de n8n que admita tipos de contenido personalizados de WordPress, gestione la paginación de la API REST y simplifique las automatizaciones.
author: Pier Gorelli
cover: ../images/n8n-nodes.png
alt: Editor de flujos de n8n con nodos personalizados
tags:
- n8n
- nodo
- automatización
- WordPress
translationKey: creating-a-custom-n8n-node-for-wordpress-managing-custom-post-types
---
En estos últimos días de primavera, antes de que empiece oficialmente el verano, me he puesto a experimentar con la automatización para crear un chatbot que pueda consultar los contenidos de una web de WordPress. Necesitaba un producto mínimo viable estable, rápido de implementar y con una buena relación entre calidad, tiempo y coste. Elegí **n8n**.

---

## Las limitaciones del nodo oficial de WordPress

n8n ofrece nodos para obtener datos de muchas fuentes. El nodo oficial de WordPress admite tres tipos de recursos, **entradas**, **páginas** y **usuarios**. Para quienes usamos **tipos de contenido personalizados (Custom Post Types o CPT)**, es una limitación importante.

### Una alternativa con HTTP Request

Una posibilidad es apuntar el nodo **HTTP Request** directamente al endpoint deseado. Por ejemplo,

```
/wp-json/wp/v2/products
```

Funciona, pero añade varias complicaciones.

* Hay que gestionar la **autenticación a mano**.
* La **estructura de datos** varía.
* Falta una **interfaz guiada** para explorar y filtrar el contenido.

### El problema de la paginación

Una de las razones que me llevó a desarrollar mi propio nodo fue la necesidad de recuperar **todos los elementos** de un tipo de contenido personalizado.

Por rendimiento, WordPress limita a **100 elementos** la respuesta a cada petición de la API REST.

Podría crear un **bucle** en el flujo de n8n e incrementar el parámetro **page** hasta obtener todos los datos. Pero el nodo oficial ya tiene una solución mucho más limpia. La operación **Get Many** con la opción **Return All** gestiona la paginación internamente.

## Mi solución

Partí del repositorio de inicio de n8n, [n8n-nodes-starter](https://github.com/n8n-io/n8n-nodes-starter), que incluye las dependencias y el linter para el análisis estático del código.

Para estructurar el código me fijé en el nodo oficial de WordPress. Permite ejecutar las siguientes operaciones sobre **Posts**, **Pages** y **Users**.

* **Get**
* **Get Many**
* **Create**
* **Update**
* **Delete**

### Selección dinámica del tipo de contenido

Mi nodo cambia un poco la lógica. Permite elegir el tipo de contenido entre los que devuelve el endpoint `types` de la API REST de la instalación de WordPress, sin tener que definir de antemano los recursos disponibles.

### Implementación del campo dinámico

Necesitamos una propiedad nueva del nodo, un campo de opciones que se rellena de forma dinámica con el método `getPostTypes`.

**Definición en CtpDescription.ts**

```typescript
{
  displayName: 'Post Type Name or ID',
  name: 'postType',
  type: 'options',
  typeOptions: {
    loadOptionsMethod: 'getPostTypes',
  },
  required: true,
  default: '',
  description: 'The post type to work with (post, page, or any custom post type). Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
}
```

**Implementación del método en WordpressCpt.node.ts**

```typescript
async getPostTypes(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
  const returnData: INodePropertyOptions[] = [];
  const types = await wordpressApiRequest.call(this, 'GET', '/types', {});
  
  for (const [_, type] of Object.entries(types)) {
    const { name: typeName, rest_base: typeRestBase } = type as { name: string; rest_base: string };

    returnData.push({
      name: typeName,
      value: typeRestBase,
    });
  }
  
  return returnData;
}
```

### Gestión dinámica de los endpoints

El endpoint `types` devuelve un objeto JSON con los tipos de contenido configurados en la instalación. Para el campo `value` de cada opción usamos la propiedad `rest_base`, que indica el endpoint sobre el que trabajarán los métodos.

Dos funciones de **GenericFunctions.ts** gestionan las llamadas a la API.

* `wordpressApiRequest`
* `wordpressApiRequestAllItems`

### La diferencia clave

En el nodo oficial los endpoints están escritos en el código. En el nuevo los proporciona la propiedad `postType` que acabamos de definir.

Por ejemplo, el método `getAll` llama al endpoint con el valor de `postType`. Así puede trabajar con cualquier tipo de contenido personalizado de la instalación.

## Ventajas

### 1. Flexibilidad

* Compatibilidad automática con los tipos personalizados.
* Interfaz familiar para quienes ya usan el nodo oficial.
* Configuración automática de los endpoints.

### 2. Paginación automática

* **Return All** permite recuperar todo el contenido.
* El nodo gestiona el límite de 100 elementos por petición.
* El flujo queda libre de bucles manuales.

### 3. Mejor experiencia de uso

* Desplegable dinámico con los tipos disponibles.
* Mismo patrón de uso que el nodo oficial.
* Autenticación integrada.

## Resultados

El nodo me permitió prescindir de las soluciones provisionales con **HTTP Request**, reducir considerablemente el tiempo de desarrollo del chatbot y gestionar miles de entradas personalizadas sin intervención manual. Todo ello conservando la coherencia con el resto de n8n.

## Cómo probar el nodo

1. Clona el repositorio.
2. Instala las dependencias con `npm install`.
3. Compila con `npm run build`.
4. Enlaza el paquete mediante `npm link`.
5. En la carpeta `~/.n8n/custom` (créala si hace falta), ejecuta `npm link n8n-nodes-wordpress-cpt`.

## Captura de pantalla

![El nuevo nodo de WordPress en acción](../images/wordpress-cpt-full.png)

## Conclusiones

Este desarrollo es un ejemplo de cómo ampliar n8n para un caso concreto aprovechando el trabajo de la comunidad y añadiendo las funciones que faltan.

Las claves fueron cuatro.

1. **Reutilizar** el código existente con criterio.
2. **Avanzar por etapas**, a partir de limitaciones concretas.
3. **Cuidar la experiencia de uso** manteniendo patrones familiares.
4. **Resolver los endpoints de forma dinámica**.

Si trabajas a menudo con tipos de contenido personalizados en WordPress, esta solución se integra bien en n8n y permite aumentar el volumen de datos sin complicar el flujo.

## Recursos

- [Repositorio del nodo en GitHub](https://github.com/lupin72/n8n-wordress-custom-node#:~:text=Settings-,n8n%2Dwordress%2Dcustom%2Dnode,-Public)
- [Cómo crear un nodo personalizado en n8n](https://docs.n8n.io/integrations/creating-nodes/overview/)
- [Documentación del nodo de WordPress](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.wordpress/)
