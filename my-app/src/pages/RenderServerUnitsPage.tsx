import "./RenderServerUnitsPage.css";
import { type FC, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Col, Container, Row, Spinner } from "react-bootstrap";
import { RamFilter } from "../components/RamFilter";
import { Pagination } from "../components/Pagination";
import { ROUTES } from "../Routes";
import { RenderServerUnitCard } from "../components/RenderServerUnitCard";
import { useDispatch, useSelector } from "react-redux";
import {
  MIN_RAM,
  MAX_RAM,
  setMinValueAction,
  setMaxValueAction,
  setCurrentPageAction,
  getRenderServerUnits,
  deleteRenderServerUnit,
} from "../slices/renderServerUnitsSlice";
import { type AppDispatch, type RootState } from "../store";

const RenderServerUnitsPage: FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    minValue,
    maxValue,
    items,
    loading,
    error,
    deletingId,
    currentPage,
    totalPages,
  } = useSelector((state: RootState) => state.renderServerUnits);

  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getRenderServerUnits());
  }, [dispatch, currentPage]);

  const handlePageChange = (page: number) => {
    dispatch(setCurrentPageAction(page));
  };

  const handleSearch = () => {
    if (currentPage === 1) {
      dispatch(getRenderServerUnits());
    } else {
      dispatch(setCurrentPageAction(1));
    }
  };

  const handleDelete = (renderServerUnitId?: number) => {
    if (renderServerUnitId !== undefined) {
      dispatch(deleteRenderServerUnit(renderServerUnitId));
    }
  };

  const handleCardClick = (renderServerUnitId?: number) => {
    if (renderServerUnitId !== undefined) {
      navigate(`${ROUTES.DETAIL}/${renderServerUnitId}`);
    }
  };

  return (
    <Container fluid className="unitsPage">
      <RamFilter
        min={MIN_RAM}
        minValue={minValue}
        setMinValue={(value) => dispatch(setMinValueAction(value))}

        max={MAX_RAM}
        maxValue={maxValue}
        setMaxValue={(value) => dispatch(setMaxValueAction(value))}

        onApply={handleSearch}
        disabled={loading}
      />

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" />
        </div>
      ) : error ? (
        <div>
          <h1>{error}</h1>
        </div>
      ) : !items.length ? (
        <div>
          <h1>Ничего не найдено</h1>
        </div>
      ) : (
        <>
          <Row className="unitsRow g-0">
            {items.map((item) => (
              <Col key={item.id} className="unitsColumn">
                <RenderServerUnitCard
                  onClick={() => handleCardClick(item.id)}
                  onDelete={() => handleDelete(item.id)}
                  deleting={deletingId === item.id}
                  deleteDisabled={deletingId !== null}
                  {...item}
                />
              </Col>
            ))}
          </Row>

          <div className="d-flex justify-content-center">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </Container>
  );
};

export default RenderServerUnitsPage;
