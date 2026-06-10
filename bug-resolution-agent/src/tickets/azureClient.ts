import axios, { AxiosError } from 'axios';
import { config } from '../config';
import type { TicketDetails } from '../types';

function buildAuthHeader(): string {
  const encoded = Buffer.from(':' + config.azure.pat).toString('base64');
  return `Basic ${encoded}`;
}

function parseFields(fields: Record<string, unknown>): Omit<TicketDetails, 'id' | 'raw'> {
  const tagStr = typeof fields['System.Tags'] === 'string' ? fields['System.Tags'] : '';
  const assignedTo = fields['System.AssignedTo'];

  return {
    title: String(fields['System.Title'] ?? ''),
    description: String(fields['System.Description'] ?? ''),
    type: String(fields['System.WorkItemType'] ?? ''),
    state: String(fields['System.State'] ?? ''),
    priority: String(fields['Microsoft.VSTS.Common.Priority'] ?? ''),
    assignedTo:
      assignedTo && typeof assignedTo === 'object'
        ? String((assignedTo as Record<string, unknown>)['displayName'] ?? '')
        : undefined,
    tags: tagStr
      ? tagStr.split(';').map((t) => t.trim()).filter(Boolean)
      : [],
  };
}

export async function getWorkItem(id: string): Promise<TicketDetails> {
  const url = `${config.azure.url}/${id}?api-version=7.1`;

  try {
    const response = await axios.get<Record<string, unknown>>(url, {
      headers: { Authorization: buildAuthHeader() },
    });

    const data = response.data;
    const fields = (data['fields'] ?? {}) as Record<string, unknown>;

    return {
      id: String(data['id'] ?? id),
      ...parseFields(fields),
      raw: data,
    };
  } catch (err) {
    const axiosErr = err as AxiosError;
    const status = axiosErr.response?.status;
    if (status === 401 || status === 403) {
      throw new Error(`Azure DevOps auth failed (${status}). Check your AZURE_PAT.`);
    }
    if (status === 404) {
      throw new Error(`Work item ${id} not found. Check your AZURE_DEVOPS_URL and ticket ID.`);
    }
    throw err;
  }
}
