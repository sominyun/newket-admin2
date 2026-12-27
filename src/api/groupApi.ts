import { apiGet, apiPost, apiPut } from "./client.ts";
import type {
  CreateGroupRequest,
  CreateGroupResponse,
  GroupTableDto,
} from "./types.ts";

export function getAllGroups() {
  return apiGet<GroupTableDto[]>(`/group`);
}

export function saveGroups(groups: GroupTableDto[]) {
  return apiPut<void>(`/group`, groups);
}

export function createGroup(request: CreateGroupRequest) {
  return apiPost<CreateGroupResponse>(`/group`, request);
}
