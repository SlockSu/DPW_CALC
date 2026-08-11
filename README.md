
DPW_APP_V7_Canvas_Center_Fix

修正:
1. Die绘制基点错误
2. 后端Die坐标定义为Die中心
3. Canvas绘制时中心转换为左上角
4. 增加Wafer Center Marker
5. 增加XY坐标轴

核心转换:

canvasX = centerX + waferX * scale

canvasY = centerY - waferY * scale

Die绘制:

drawX = canvasX - dieWidthPixel/2
drawY = canvasY - dieHeightPixel/2
