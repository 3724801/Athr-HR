import { TestBed } from "@angular/core/testing";
import { NgxsModule, Store } from "@ngxs/store";
import { CategoryState } from "./CategoryState";
import { CategoryService } from "../../../services/AthrHR";
import { of, throwError } from "rxjs";
import { 
  GetAllCategories, GetAllCategoriesSuccess, GetAllCategoriesFailure 
} from "../actions/GetAllCategories";

import { 
  GetCategoryById, GetCategoryByIdSuccess, GetCategoryByIdFailure 
} from "../actions/GetCategory";

describe("CategoryState Unit Tests", () => {

  let store: Store;
  let categoryServiceMock: any;

  beforeEach(() => {
    categoryServiceMock = {
      getCategories: jasmine.createSpy().and.returnValue(of({
        data: [{ id: 1, name: "Test" }],
        total: 1,
        currentPage: 1
      })),
      getCategory: jasmine.createSpy().and.returnValue(of({ id: 1, name: "Cat 1" }))
    };

    TestBed.configureTestingModule({
      imports: [NgxsModule.forRoot([CategoryState])],
      providers: [
        { provide: CategoryService, useValue: categoryServiceMock }
      ]
    });

    store = TestBed.inject(Store);
  });

  // ===================== GetAllCategories ===========================
  it("should set loading true on GetAllCategories", () => {
    store.dispatch(new GetAllCategories({ currentPage: 1, perPage: 10 }));

    const state = store.selectSnapshot(CategoryState);
    expect(state.loading).toBeTrue();
    expect(state.error).toBeNull();
    expect(categoryServiceMock.getCategories).toHaveBeenCalled();
  });

  it("should update state on GetAllCategoriesSuccess", () => {
    const response = { data: [{ id: 1 }], total: 10, currentPage: 1 };

    store.dispatch(new GetAllCategoriesSuccess(response));

    const state = store.selectSnapshot(CategoryState);
    expect(state.categories.length).toBe(1);
    expect(state.total).toBe(10);
    expect(state.currentPage).toBe(1);
    expect(state.loading).toBeFalse();
  });

  it("should set error on GetAllCategoriesFailure", () => {
    const mockError = { message: "Error loading" };

    store.dispatch(new GetAllCategoriesFailure(mockError));

    const state = store.selectSnapshot(CategoryState);
    expect(state.error).toEqual(mockError);
    expect(state.loading).toBeFalse();
  });

  // ===================== GetCategoryById ===========================
  it("should set loading on GetCategoryById", () => {
    store.dispatch(new GetCategoryById(1));

    const state = store.selectSnapshot(CategoryState);
    expect(state.loading).toBeTrue();
    expect(categoryServiceMock.getCategory).toHaveBeenCalledWith(1);
  });

  it("should update selectedCategory on GetCategoryByIdSuccess", () => {
    const category = { id: 1, name: "Test" };

    store.dispatch(new GetCategoryByIdSuccess(category));

    const state = store.selectSnapshot(CategoryState);
    expect(state.selectedCategory).toEqual(category);
    expect(state.loading).toBeFalse();
  });

  it("should set error on GetCategoryByIdFailure", () => {
    const error = { message: "Not found" };

    store.dispatch(new GetCategoryByIdFailure(error));

    const state = store.selectSnapshot(CategoryState);
    expect(state.error).toEqual(error);
    expect(state.loading).toBeFalse();
  });
});

