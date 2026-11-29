import "./TabBar.css";
import { type FC, useState } from "react";
import { Navbar, Nav, Spinner } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../Routes";

import axios from "axios";
import { useSelector, useDispatch } from "react-redux"
import { setAuthenticatedAction } from "../slices/userSlice"
import { resetFilterAction } from "../slices/renderServerUnitsSlice"
import { publicAsset } from "../modules/publicAsset";

export const TabBar: FC = () => {
  const isAuth = useSelector((s: any) => s.user.isAuthenticated)
  // список из store: кнопка «Лента» открывает первую карточку
  const cards = useSelector((s: any) => s.renderServerUnits.items)
  const dispatch = useDispatch()

  const navigate = useNavigate();
  const location = useLocation();

  const isList = location.pathname === ROUTES.LIST;
  const isDetail = location.pathname.startsWith(ROUTES.DETAIL);
  const isAdd = location.pathname === ROUTES.ADD;
  const isLogin = location.pathname === ROUTES.LOGIN;

  const [loggingOut, setLoggingOut] = useState(false);

  const goToList = () => navigate(ROUTES.LIST);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await axios.post(
        "/api/sign-out",
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        }
      );
    } catch (error) {
      console.error("Ошибка выхода", error);
    } finally {
      // локально выходим в любом случае, даже если запрос не прошёл
      localStorage.removeItem("access_token");
      dispatch(setAuthenticatedAction(false));
      dispatch(resetFilterAction());
      navigate(ROUTES.LOGIN);
      setLoggingOut(false);
    }
  };

  const goToDetail = () => {
    const firstId = cards[0]?.id;
    if (firstId) {
      navigate(`${ROUTES.DETAIL}/${firstId}`);
    }
  };

  return (
    <Navbar fixed="bottom" className="tabBar">
      <Nav className="tabBarNav">
        <Nav.Link active={isDetail} onClick={goToDetail}>
          <img className="tabBarIcon" src={publicAsset("home.png")} alt="Лента" />
        </Nav.Link>
        <Nav.Link active={isAdd} disabled={!isAuth} onClick={() => navigate(ROUTES.ADD)}>
          <img className="tabBarIcon" src={publicAsset("add.png")} alt="Добавление" />
        </Nav.Link>
        <Nav.Link active={isList} onClick={goToList}>
          <img className="tabBarIcon" src={publicAsset("grid.png")} alt="Плитка" />
        </Nav.Link>
        {isAuth ? (
          <Nav.Link disabled={loggingOut} onClick={handleLogout}>
            {loggingOut ? (
              <Spinner animation="border" size="sm" />
            ) : (
              <img className="tabBarIcon" src={publicAsset("logout.png")} alt="Выход" />
            )}
          </Nav.Link>
        ) : (
          <Nav.Link active={isLogin} onClick={() => navigate(ROUTES.LOGIN)}>
            <img className="tabBarIcon" src={publicAsset("auth.png")} alt="Вход" />
          </Nav.Link>
        )}
      </Nav>
    </Navbar>
  );
};
