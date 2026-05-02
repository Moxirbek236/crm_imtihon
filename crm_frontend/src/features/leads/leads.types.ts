// Lead statuses (Kanban columns) — kept for modal status selects
export type LeadStatus =
    | "NEW"
    | "CONTACTED"
    | "CAME_TO_BRANCH"
    | "REMAINED_IN_BRANCH";

// ─── Lid (Lead) ─────────────────────────────────────────────────────────────

export interface LidItem {
    id: number;
    fullname: string;
    name: string;
    phone: string;
    description?: string;


}

export interface LidResponse {
    success: boolean;
    data: LidItem[];
}

export interface CreateLidRequest {
    branchId: number;
    lidSectionId: number;
    lidFromId?: number;
    name: string;
    phone: string;
    description?: string;
}

export interface UpdateLidRequest {
    id: number;
    branchId?: number;
    lidSectionId?: number;
    lidFromId?: number;
    name?: string;
    phone?: string;
    description?: string;
}

// ─── Lid Group ───────────────────────────────────────────────────────────────

export interface LidGroup {
    id: number;
    branchId: number;
    name: string;
}

export interface LidGroupsResponse {
    success: boolean;
    data: LidGroup[];
}

export interface LidGroupWithSections {
    id: number;
    branchId: number;
    name: string;
    lidSections: LidGroupSection[];
}

export interface CreateLidGroupRequest {
    branchId: number;
    name: string;
}

export interface UpdateLidGroupRequest {
    id: number;
    branchId?: number;
    name?: string;
}

// ─── Lid Group Section ───────────────────────────────────────────────────────

export interface LidGroupSection {
    id: number;
    branchId: number;
    lidGroupId: number;
    name: string;
}

export interface LidGroupSectionsResponse {
    success: boolean;
    data: LidGroupSection[];
}

export interface CreateLidGroupSectionRequest {
    branchId: number;
    lidGroupId: number;
    name: string;
}

// ─── Lid From (Source) ───────────────────────────────────────────────────────

export interface LidFrom {
    id: number;
    branchId: number;
    title: string;
}

export interface LidFromsResponse {
    success: boolean;
    data: LidFrom[];
}

export interface CreateLidFromRequest {
    branchId: number;
    title: string;
}

// ─── Legacy types (kept for backward compat) ─────────────────────────────────

export interface UpdateLeadRequest {
    id?: number;
    fullname?: string;
    phone?: string;
    status?: LeadStatus;
    comment?: string;
    courseId?: number;
}
