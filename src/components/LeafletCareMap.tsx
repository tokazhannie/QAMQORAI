import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ApprovedVolunteer, CareOrganization, Language } from '../types';
import { CARE_CATEGORY_MAP } from '../data/careMapData';

interface LeafletCareMapProps {
  language: Language;
  center: [number, number];
  zoom: number;
  organizations: CareOrganization[];
  volunteers: ApprovedVolunteer[];
  selectedId: string | null;
  selectedKind: 'org' | 'volunteer' | null;
  userLocation: { lat: number; lng: number } | null;
  pickMode?: boolean;
  onSelectOrganization: (org: CareOrganization) => void;
  onSelectVolunteer: (vol: ApprovedVolunteer) => void;
  onPickCoordinates?: (lat: number, lng: number) => void;
}

export const LeafletCareMap: React.FC<LeafletCareMapProps> = ({
  language,
  center,
  zoom,
  organizations,
  volunteers,
  selectedId,
  selectedKind,
  userLocation,
  pickMode = false,
  onSelectOrganization,
  onSelectVolunteer,
  onPickCoordinates,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const lastViewKeyRef = useRef<string>('');

  const callbacksRef = useRef({
    onSelectOrganization,
    onSelectVolunteer,
    onPickCoordinates,
    pickMode,
  });
  callbacksRef.current = {
    onSelectOrganization,
    onSelectVolunteer,
    onPickCoordinates,
    pickMode,
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const userLayer = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (callbacksRef.current.pickMode && callbacksRef.current.onPickCoordinates) {
        callbacksRef.current.onPickCoordinates(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6)),
        );
      }
    });

    mapRef.current = map;
    markersLayerRef.current = markersLayer;
    userLayerRef.current = userLayer;
    lastViewKeyRef.current = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const viewKey = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;
    if (lastViewKeyRef.current !== viewKey) {
      lastViewKeyRef.current = viewKey;
      map.flyTo(center, zoom, { duration: 0.65 });
    }
  }, [center, zoom]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    organizations.forEach((org) => {
      const meta = CARE_CATEGORY_MAP[org.category] || CARE_CATEGORY_MAP.public_assoc;
      const isSelected = selectedKind === 'org' && selectedId === org.id;

      const icon = L.divIcon({
        className: 'qamqor-map-pin',
        html: `<div style="width:${isSelected ? 46 : 38}px;height:${
          isSelected ? 46 : 38
        }px;border-radius:9999px;background:${meta.color};color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:${
          isSelected ? 21 : 18
        }px;border:${
          isSelected ? '4px solid #0F294A' : '3px solid #ffffff'
        };box-shadow:0 4px 12px rgba(15,41,74,0.28);cursor:pointer;">${
          meta.emoji
        }</div>`,
        iconSize: [isSelected ? 46 : 38, isSelected ? 46 : 38],
        iconAnchor: [isSelected ? 23 : 19, isSelected ? 23 : 19],
      });

      const marker = L.marker([org.lat, org.lng], { icon });
      marker.bindTooltip(
        () => {
          const el = document.createElement('span');
          el.textContent = org.name;
          el.style.fontWeight = '700';
          el.style.fontSize = '13px';
          return el;
        },
        { direction: 'top', offset: [0, -18] },
      );

      marker.on('click', () => {
        callbacksRef.current.onSelectOrganization(org);
      });

      marker.addTo(layer);
    });

    volunteers.forEach((vol) => {
      const isSelected = selectedKind === 'volunteer' && selectedId === vol.id;

      const icon = L.divIcon({
        className: 'qamqor-volunteer-pin',
        html: `<div style="width:${isSelected ? 44 : 36}px;height:${
          isSelected ? 44 : 36
        }px;border-radius:9999px;background:#15803D;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:${
          isSelected ? 20 : 17
        }px;border:${
          isSelected ? '4px solid #0F294A' : '3px solid #ffffff'
        };box-shadow:0 4px 12px rgba(21,128,61,0.32);cursor:pointer;">💚</div>`,
        iconSize: [isSelected ? 44 : 36, isSelected ? 44 : 36],
        iconAnchor: [isSelected ? 22 : 18, isSelected ? 22 : 18],
      });

      const marker = L.marker([vol.lat, vol.lng], { icon });
      marker.bindTooltip(
        () => {
          const el = document.createElement('span');
          el.textContent = `${
            language === 'kk' ? 'Тексерілген волонтер: ' : 'Проверенный волонтёр: '
          }${vol.displayName}`;
          el.style.fontWeight = '700';
          el.style.fontSize = '13px';
          return el;
        },
        { direction: 'top', offset: [0, -16] },
      );

      marker.on('click', () => {
        callbacksRef.current.onSelectVolunteer(vol);
      });

      marker.addTo(layer);
    });
  }, [organizations, volunteers, selectedId, selectedKind, language]);

  useEffect(() => {
    const layer = userLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (!userLocation) return;

    const userCircle = L.circleMarker([userLocation.lat, userLocation.lng], {
      radius: 10,
      color: '#1D4ED8',
      weight: 3,
      fillColor: '#3B82F6',
      fillOpacity: 0.9,
    });

    userCircle.bindTooltip(
      () => {
        const el = document.createElement('span');
        el.textContent =
          language === 'kk' ? 'Сіздің орналасқан жеріңіз' : 'Ваше местоположение';
        el.style.fontWeight = '700';
        return el;
      },
      { direction: 'top' },
    );

    userCircle.addTo(layer);
  }, [userLocation, language]);

  return (
    <div className="relative w-full h-[380px] sm:h-[480px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
      <div
        ref={containerRef}
        className={`w-full h-full z-0 ${pickMode ? 'cursor-crosshair' : ''}`}
        aria-label={
          language === 'kk'
            ? 'Қызылорда облысы бойынша қамқорлық картасы'
            : 'Интерактивная карта заботы по Кызылординской области'
        }
      />
      {pickMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[450] bg-[#0F294A] text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md pointer-events-none">
          {language === 'kk'
            ? 'Картадан мекеме орнын басып таңдаңыз'
            : 'Нажмите на карту, чтобы выбрать координаты'}
        </div>
      )}
    </div>
  );
};
