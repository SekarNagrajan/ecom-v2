# VGM how-to

## Prerequisites
- Container packed; weighing method known (Method 1 or Method 2 as applicable).
- VGM menu access (`VGM`) and booking/container reference.
- Submit before the vessel VGM cut-off for the sailing.

## Submit or update VGM
1. Open [[cite:/app/vgm|VGM]].
2. Select or enter the booking / container (`ecomvgm.do` / VGMServlet in production Online).
3. Enter verified gross mass, unit, and weighing details.
4. Submit on the VGM screen before cut-off.
5. Backend: **`EcomVGMBean`** (+ `EcomV1VGMBean` when V1 dual path is on) and **`EcomVGMVDSService`**.

## Expected outcome
A VGM declaration recorded for the container, visible in the VGM list with status.

## Tips
- Late VGM can block vessel loading — check cut-offs on schedules/booking.
- Weight units must match the form (kg vs lb as shown).
- Assistant explains steps and cut-offs; **submission happens only on the VGM screen**.

## Backend ownership
- **`EcomVGMBean`** / **`EcomV1VGMBean`**
- VDS: **`EcomVGMVDSService`**
