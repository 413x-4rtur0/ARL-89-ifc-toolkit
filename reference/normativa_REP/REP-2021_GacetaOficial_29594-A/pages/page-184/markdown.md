![img-138.jpeg](img-138.jpeg)

$y_s$ = la profundidad de socavación, en m.
$y_1$ = la profundidad promedio del canal principal aguas arriba de la estructura, en m.
$y_o$ = la profundidad promedio del flujo en la región con contracción antes de la socavación, en m.
$Q_1$ = el caudal en el canal principal aguas arriba de la estructura, en m³/s.
$Q_2$ = el caudal en la región con contracción, en m³/s. El caudal a utilizar debe ser el del área de interés del estudio, ya sea el caudal del canal principal o el caudal del flujo de la planicie de inundación
$W_1$ = el ancho del fondo del canal principal aguas arriba de la estructura, en m.
$W_2$ = el ancho del canal principal en la sección con contracción, menos el ancho de las pilas intermedias, en m.
$k_1$ = un exponente empírico.

![img-139.jpeg](img-139.jpeg)

El exponente $k_1$ debe determinarse a partir de la siguiente tabla

Cuadro 12.3.3.2-1 Exponente Empírico $k_1$

|  $V_r/T$ | $k_1$ | Modalidad de Transporte de Sedimentos  |
| --- | --- | --- |
|  < 0.50 | 0.59 | Principalmente material en contacto con el lecho  |
|  0.50 a 2.0 | 0.64 | Algo de material suspendido  |
|  > 2.0 | 0.69 | Principalmente material suspendido  |

En donde:

$V_r$ Velocidad al esfuerzo cortante, dada por $V_r = (g \cdot y_1 \cdot S_1)^{1/2}$

g la aceleracion de la gravedad, 9.81 m/s².
$S_1$ la pendiente de la línea de energía del canal principal, en m/m

T la velocidad de caída de la partícula desedimento

La velocidad de caída de la partícula de sedimentos igual a

$$T = \left( \frac{\log_{10}(D_{10}) + 5}{3.70} \right)^{3.44} \quad (12.3.3.2-2)$$

### 12.3.3.3 Socavación de Agua Clara

Para cauces en los cuales la velocidad media del área de análisis $V_{avg}$ es mayor que la velocidad crítica del sedimento, la profundidad de socavación

del $D_{10}$ del sedimento. Esta velocidad se debe determinar utilizando la figura 6.8 del HEC-18, la cual provee curvas para estimar este parámetro en agua a 0 °C, 20 °C y 40 °C. La ecuación 12.3.3.2-2 es una interpolación de las curvas de esta figura para sedimentos en agua 30 °C.

Velocidad de Caída de Partículas gramulares

Es importante notar que la ecuación 12.3.3.2-1 no toma en cuenta la cohesión de limos y arcillas. Para suelos cohesivos altamente compactados (OCR >> 1), los resultados de esta ecuación serán conservado-res, ya la socavación real será inferior a la predicha. La ecuación propuesta por Brisud et al. (2011) es capaz de tomar en cuenta la cohesión del suelo, obteniendo estimados de socavación más precisos.

Sin embargo, esta ecuación requiere el cortante crítico del sedimento. Este parámetro no puede determinarse de forma analítica; este parámetro solamente se puede determinar mediante una prueba de laboratorio. De realizarse los ensayos de laboratorio pertinentes, se permitirá el uso de dicha ecuación.

### C12.3.3.3

La ecuación presentada para el cálculo de la socavación por contracción para lechos de agua clara consiste en una variante sugerida por Lauren (1963) y recomendada por la Hydraulic Engineering Circular