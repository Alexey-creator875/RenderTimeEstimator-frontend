import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import { api } from "../api";
import {
    type HandlerRenderServerUnitDetail,
    type HandlerRenderServerUnitListItem,
    type HandlerRenderServerUnitsResponse,
} from "../api/Api";
import { RENDER_SERVER_UNITS_MOCK } from "../modules/mock";
import { withProxyMedia } from "../modules/mediaUrl";
import { setAuthenticatedAction } from "./userSlice";

export const MIN_RAM = 8;
export const MAX_RAM = 128;
const PAGE_LIMIT = 10;

interface RenderServerUnitsState {
    minValue: number;
    maxValue: number;
    items: HandlerRenderServerUnitListItem[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    // карточка ленты
    current: HandlerRenderServerUnitDetail | null;
    currentLoading: boolean;
    currentError: string | null;
    likeLoading: boolean;
    deletingId: number | null;
}

const initialState: RenderServerUnitsState = {
    minValue: MIN_RAM,
    maxValue: MAX_RAM,
    items: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 0,
    current: null,
    currentLoading: false,
    currentError: null,
    likeLoading: false,
    deletingId: null,
};

const filterMock = (minValue: number, maxValue: number) =>
    RENDER_SERVER_UNITS_MOCK.renderServerUnits.filter(
        (item) => item.ram >= minValue && item.ram <= maxValue
    );

// Загрузка списка серверов с учётом фильтра из store
export const getRenderServerUnits = createAsyncThunk<
    HandlerRenderServerUnitsResponse,
    void,
    { state: RootState; rejectValue: string }
>(
    "renderServerUnits/getRenderServerUnits",
    async (_, { getState, rejectWithValue }) => {
        const state = getState();
        const { minValue, maxValue, currentPage } = state.renderServerUnits;

        try {
            // secure: true — отправляем токен (если он есть), чтобы бэкенд вернул is_mine
            const response = await api.api.renderServerUnitsList(
                {
                    min: minValue,
                    max: maxValue,
                    page: currentPage,
                    limit: PAGE_LIMIT,
                },
                { secure: true }
            );
            return {
                ...response.data,
                renderServerUnits: (response.data.renderServerUnits ?? []).map(withProxyMedia),
            };
        } catch {
            // Если бэкенд недоступен, гостю показываем mock-данные
            if (!state.user.isAuthenticated) {
                const filtered = filterMock(minValue, maxValue);
                const offset = (currentPage - 1) * PAGE_LIMIT;
                return {
                    renderServerUnits: filtered.slice(offset, offset + PAGE_LIMIT),
                    total: filtered.length,
                    page: currentPage,
                    limit: PAGE_LIMIT,
                };
            }
            return rejectWithValue("Ошибка при загрузке данных");
        }
    }
);

// Загрузка карточки ленты по id. При next=true возвращается следующая за id карточка
export const getRenderServerUnit = createAsyncThunk(
    "renderServerUnits/getRenderServerUnit",
    async (
        { id, next }: { id: number; next?: boolean },
        { getState, rejectWithValue }
    ) => {
        const state = getState() as { user: { isAuthenticated: boolean } };

        try {
            // secure: true — отправляем токен (если он есть), чтобы бэкенд вернул is_liked
            const response = await api.api.renderServerUnitsDetail(
                id,
                next ? { next: "true" } : undefined,
                { secure: true }
            );
            const unit = response.data.renderServerUnit;
            if (!unit) {
                return rejectWithValue("Сервер не найден");
            }
            return withProxyMedia(unit);
        } catch {
            // Если бэкенд недоступен, гостю показываем mock-данные
            if (!state.user.isAuthenticated) {
                const units = RENDER_SERVER_UNITS_MOCK.renderServerUnits;
                const index = units.findIndex((item) => item.id === id);
                const found = next ? units[(index + 1) % units.length] : units[index];
                if (found) {
                    return { ...found, is_liked: false };
                }
            }
            return rejectWithValue("Ошибка при загрузке данных");
        }
    }
);

// Поставить (like = true) или снять (like = false) лайк. Только для авторизованных
export const likeRenderServerUnit = createAsyncThunk(
    "renderServerUnits/likeRenderServerUnit",
    async (
        { id, like }: { id: number; like: boolean },
        { rejectWithValue }
    ) => {
        try {
            await api.api.renderServerUnitsLikeCreate(id, { like });
            return { id, like };
        } catch {
            return rejectWithValue("Не удалось изменить лайк");
        }
    }
);

// Удаление услуги (мягкое, на бэкенде). Доступно только создателю
export const deleteRenderServerUnit = createAsyncThunk(
    "renderServerUnits/deleteRenderServerUnit",
    async (id: number, { rejectWithValue }) => {
        try {
            await api.api.renderServerUnitsDelete(id);
            return id;
        } catch {
            return rejectWithValue("Не удалось удалить услугу");
        }
    }
);

const renderServerUnitsSlice = createSlice({
    name: "renderServerUnits",
    initialState,
    reducers: {
        setMinValue(state, {payload}) {
            state.minValue = payload
        },
        setMaxValue(state, {payload}) {
            state.maxValue = payload
        },
        setCurrentPage(state, action: PayloadAction<number>) {
            state.currentPage = action.payload
        },
        resetFilter(state) {
            state.minValue = MIN_RAM
            state.maxValue = MAX_RAM
            state.currentPage = 1
        },
    },
    extraReducers: (builder) => {
        builder
            // При входе и выходе сбрасываем карточку ленты: is_liked зависит от пользователя,
            // поэтому при следующем открытии ленты она будет загружена заново
            .addCase(setAuthenticatedAction, (state) => {
                state.current = null;
            })
            .addCase(getRenderServerUnits.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getRenderServerUnits.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.renderServerUnits ?? [];
                state.totalPages = Math.ceil((action.payload.total ?? 0) / PAGE_LIMIT);
            })
            .addCase(getRenderServerUnits.rejected, (state, action) => {
                state.loading = false;
                state.error = (action.payload as string) ?? "Ошибка при загрузке данных";
            })
            .addCase(getRenderServerUnit.pending, (state) => {
                state.currentLoading = true;
                state.currentError = null;
            })
            .addCase(getRenderServerUnit.fulfilled, (state, action) => {
                state.currentLoading = false;
                state.current = action.payload;
            })
            .addCase(getRenderServerUnit.rejected, (state, action) => {
                state.currentLoading = false;
                state.currentError = (action.payload as string) ?? "Ошибка при загрузке данных";
            })
            .addCase(likeRenderServerUnit.pending, (state) => {
                state.likeLoading = true;
            })
            .addCase(likeRenderServerUnit.fulfilled, (state, action) => {
                state.likeLoading = false;
                const { id, like } = action.payload;
                const current = state.current;
                // бэкенд счётчик не возвращает, поэтому обновляем его локально
                if (current && current.id === id && current.is_liked !== like) {
                    current.is_liked = like;
                    current.likes_number = (current.likes_number ?? 0) + (like ? 1 : -1);
                }
            })
            .addCase(likeRenderServerUnit.rejected, (state) => {
                state.likeLoading = false;
            })
            .addCase(deleteRenderServerUnit.pending, (state, action) => {
                state.deletingId = action.meta.arg;
            })
            .addCase(deleteRenderServerUnit.rejected, (state) => {
                state.deletingId = null;
            })
            .addCase(deleteRenderServerUnit.fulfilled, (state, action) => {
                state.deletingId = null;
                // убираем удалённую услугу из списка без повторного запроса
                state.items = state.items.filter((item) => item.id !== action.payload);
                if (state.current?.id === action.payload) {
                    state.current = null;
                }
            });
    },
});

export const {
    setMinValue: setMinValueAction,
    setMaxValue: setMaxValueAction,
    setCurrentPage: setCurrentPageAction,
    resetFilter: resetFilterAction,
} = renderServerUnitsSlice.actions

export default renderServerUnitsSlice.reducer
