import api from "./api";

export interface Device {
  id: number;
  hostname: string;
  operating_system: string;
  ip_address: string | null;
  status: string;
  last_seen: string | null;
  created_at: string;
}

export interface Alert {
  id: number;
  device_id: number;
  title: string;
  description: string;
  severity: string;
  status: string;
  event_count: number;
  created_at: string;
}

export interface SecurityEvent {
  id: number;
  device_id: number;
  event_id: number;
  event_type: string;
  severity: string;
  source: string;
  message: string | null;
  occurred_at: string;
}

export interface DeviceMetric {
  id: number;
  device_id: number;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
  recorded_at: string;
}

export async function getDevices() {
  const response = await api.get<Device[]>("/devices/");
  return response.data;
}

export async function getAlerts() {
  const response = await api.get<Alert[]>("/alerts/");
  return response.data;
}

export async function getEvents() {
  const response = await api.get<SecurityEvent[]>("/events/");
  return response.data;
}

export async function getDeviceMetrics(deviceId: number) {
  const response = await api.get<DeviceMetric[]>(
    `/metrics/${deviceId}`
  );

  return response.data;
}